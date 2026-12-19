import { readFileSync } from 'node:fs';
import {
  block,
  edge,
  face,
  mix,
  palette,
  panel,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
export const surfaces = {
  gold: surface('wall', 'plaster_lime', 0.9),
  lime: surface('trim', 'plaster_tadelakt', 0.83),
  clay: surface('roof', 'tile_ceramic', 0.84),
  timber: surface('door', 'wood_plain', 0.79),
  sill: surface('foundation', 'stone_limestone_raw', 0.89),
};

const C = palette({
  gold: 'f2b92f',
  goldSide: 'eeba3e',
  soffit: 'd39b30',
  ochre: 'c59236',
  white: 'f5f0de',
  limeShade: 'ddd7c2',
  tile: 'ba6042',
  ridge: 'a14f37',
  tileDark: 'a45840',
  green: '506244',
  greenDeep: '3a4a40',
  dark: '333b34',
  stone: 'ac9f87',
});
const { left: L, right: R, front: F, rear: B, galleryBack: G } = site.plan;
const F0 = site.arcadeFloorY,
  foundation = site.foundationY;
const arcadeTop = F0 + 3.18,
  firstTop = F0 + 6.42,
  eaves = F0 + 9.72,
  ridge = F0 + 14.27;
const middle = (B + G) * 0.5;
const frontward = [0, 0, -1],
  down = [0, -1, 0];
const longFront = edge([L, F], [R, F]);
const upperRear = edge([R, B], [L, B]);
const galleryCore = edge([L, G], [R, G]);
const west = edge([R, F], [R, B]);
const east = edge([L, B], [L, F]);
const gradeColor = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

function grade(x, z) {
  const {
    origin: [a, b],
    step,
    resolution: n,
    values,
  } = site.footingGrid;
  const u = (x - a) / step,
    v = (z - b) / step,
    i = Math.floor(u),
    j = Math.floor(v);
  const k = j * n + i;
  return mix(
    mix(values[k], values[k + 1], u - i),
    mix(values[k + n], values[k + n + 1], u - i),
    v - j,
  );
}

function wallGrade(w, u, d = 0) {
  const [x, , z] = w.p(u, 0, d);
  return grade(x, z);
}

function polygon(out, slot, w, points, depth, colour) {
  const ids = earcut(points.flat());
  for (let i = 0; i < ids.length; i += 3) {
    face(
      out,
      slot,
      ids.slice(i, i + 3).map((k) => w.p(...points[k], depth)),
      w.normal,
      colour,
    );
  }
}

function ribbon(out, slot, w, a, b, width, d, color) {
  const du = b[0] - a[0],
    dv = b[1] - a[1],
    len = Math.hypot(du, dv);
  const dx = (-dv * width) / (2 * len),
    dy = (du * width) / (2 * len);
  face(
    out,
    slot,
    [
      w.p(a[0] + dx, a[1] + dy, d),
      w.p(a[0] - dx, a[1] - dy, d),
      w.p(b[0] - dx, b[1] - dy, d),
      w.p(b[0] + dx, b[1] + dy, d),
    ],
    w.normal,
    color,
  );
}

function bay(out, w, u, v, bottom, top, lod, arc = false, depth = 0.045) {
  const x = (u + v) / 2;
  panel(out, 'timber', w, u, v, bottom, top, depth, C.green);
  panel(
    out,
    'lime',
    w,
    u - 0.08,
    v + 0.08,
    bottom - 0.084,
    bottom + 0.035,
    depth + 0.03,
    C.limeShade,
  );
  if (lod === 0) return;
  const f = depth + 0.035;
  panel(out, 'lime', w, u - 0.055, u + 0.018, bottom, top, f, C.white);
  panel(out, 'lime', w, v - 0.018, v + 0.055, bottom, top, f, C.white);
  panel(out, 'lime', w, x - 0.025, x + 0.025, bottom, top, f, C.white);
  panel(out, 'lime', w, u, v, mix(bottom, top, 0.46), mix(bottom, top, 0.46) + 0.048, f, C.white);
  if (!arc) panel(out, 'lime', w, u - 0.025, v + 0.025, top - 0.025, top + 0.059, f, C.white);
  if (lod >= 2)
    for (const s of [0.18, 0.36, 0.65, 0.82]) {
      const y = mix(bottom, top, s);
      panel(
        out,
        'timber',
        w,
        u + 0.065,
        v - 0.065,
        y - 0.02,
        y + 0.017,
        depth + 0.013,
        C.greenDeep,
      );
    }
}

function archPoints(x, r, spring, rise, steps) {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = (Math.PI * i) / steps;
    return [x - r * Math.cos(a), spring + rise * Math.sin(a)];
  });
}

function archColumns(
  out,
  w,
  spans,
  lod,
  {
    bottom = F0,
    top = arcadeTop,
    spring = F0 + 1.99,
    rise = 0.76,
    thickness = 0.32,
    live = true,
  } = {},
) {
  const subdiv = [3, 6, 9, 12][lod];
  for (let i = 0; i < spans.length - 1; i++) {
    const from = spans[i],
      to = spans[i + 1],
      x = (from + to) / 2,
      r = (to - from) * 0.398;
    const base = live ? Math.min(wallGrade(w, from), wallGrade(w, to)) - 0.14 : bottom;
    const threshold = live ? Math.min(spring + wallGrade(w, x) * 0.63, top - rise - 0.14) : spring;
    const arch = archPoints(x, r, threshold, rise, subdiv);
    for (const d of live ? (lod === 0 ? [0] : [0, -thickness]) : [0.045]) {
      if (live) {
        panel(out, 'gold', w, from, x - r, base, top, d, C.gold);
        panel(out, 'gold', w, x + r, to, base, top, d, C.gold);
        for (let j = 0; j < arch.length - 1; j++) {
          const [a, b] = [arch[j], arch[j + 1]];
          face(
            out,
            'gold',
            [w.p(...a, d), w.p(...b, d), w.p(b[0], top, d), w.p(a[0], top, d)],
            w.normal,
            C.gold,
          );
        }
      }
      for (let j = 0; j < arch.length - 1; j++) {
        const [a, b] = [arch[j], arch[j + 1]];
        ribbon(out, 'lime', w, a, b, live ? 0.145 : 0.105, d + 0.024, C.white);
      }
    }
    if (live && lod > 0) {
      for (let j = 0; j < arch.length - 1; j++) {
        const [a, b] = [arch[j], arch[j + 1]];
        face(
          out,
          'gold',
          [w.p(...a, 0), w.p(...a, -thickness), w.p(...b, -thickness), w.p(...b, 0)],
          down,
          C.soffit,
        );
      }
      for (const [u, side] of [
        [x - r, 1],
        [x + r, -1],
      ]) {
        const a = w.p(u, base),
          b = w.p(u, threshold),
          c = w.p(u - 0.01, base);
        face(
          out,
          'gold',
          [a, w.p(u, base, -thickness), w.p(u, threshold, -thickness), b],
          [(a[0] - c[0]) * side, 0, (a[2] - c[2]) * side],
          C.soffit,
        );
        if (lod > 0)
          panel(out, 'lime', w, u - 0.033, u + 0.033, base, threshold, 0.021, C.limeShade);
      }
    } else if (!live) {
      const width = r * 0.72;
      bay(out, w, x - width, x + width, bottom + 0.27, spring + 0.1, lod, true, 0.022);
      if (lod > 0)
        panel(
          out,
          'lime',
          w,
          x - 0.055,
          x + 0.055,
          spring + rise * 0.44,
          spring + rise * 0.57,
          0.073,
          C.limeShade,
        );
    }
  }
}

const spans = (margin, width, n, variation = 0) =>
  Array.from(
    { length: n + 1 },
    (_, i) =>
      margin + (i * (width - 2 * margin)) / n + (i && i < n ? Math.sin(3.2 * i) * variation : 0),
  );

function trimBands(out, w, ys, low = 0, high = w.length, lod = 0) {
  for (const y of ys) {
    panel(out, 'lime', w, low, high, y, y + 0.11, 0.042, C.white);
    if (lod > 1) panel(out, 'lime', w, low, high, y + 0.06, y + 0.1, 0.072, C.limeShade);
  }
}

function profile(center, half, low, height, lod) {
  const shape =
    lod === 0
      ? [
          [0, 1],
          [0.24, 0.91],
          [0.48, 0.62],
          [0.79, 0.38],
          [1, 0.16],
          [1, 0],
        ]
      : [
          [0, 1],
          [0.12, 0.985],
          [0.21, 0.931],
          [0.24, 0.83],
          [0.37, 0.7],
          [0.51, 0.59],
          [0.57, 0.545],
          [0.7, 0.48],
          [0.81, 0.406],
          [0.93, 0.28],
          [0.99, 0.18],
          [1, 0.085],
          [0.91, 0],
        ];
  return [
    ...shape
      .slice(1)
      .reverse()
      .map(([x, y]) => [center - half * x, low + height * y]),
    ...shape.map(([x, y]) => [center + half * x, low + height * y]),
  ];
}

function gable(out, w, center, half, low, height, lod, large = false) {
  const p = profile(center, half, low, height, lod);
  polygon(out, 'gold', w, p, 0.015, C.gold);
  if (lod > 0) polygon(out, 'gold', w, p, -0.16, C.goldSide);
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b] = [p[i], p[i + 1]];
    if (lod > 0)
      face(
        out,
        'lime',
        [w.p(...a, 0.032), w.p(...b, 0.032), w.p(...b, -0.19), w.p(...a, -0.19)],
        up,
        C.limeShade,
      );
    ribbon(out, 'lime', w, a, b, large ? 0.139 : 0.1, 0.049, C.white);
  }
  const size = large ? 0.47 : 0.28;
  bay(out, w, center - size, center + size, low + 0.1, low + height * 0.49, lod, false, 0.05);
  if (large)
    bay(
      out,
      w,
      center - 0.2,
      center + 0.2,
      low + height * 0.68,
      low + height * 0.9,
      lod,
      false,
      0.05,
    );
  if (lod > 1)
    for (const sign of [-1, 1]) {
      const x = center + half * sign * 0.81,
        y = low + 0.29;
      let a = [x + 0.19, y];
      for (let i = 1; i <= 13; i++) {
        const r = 0.19 * (1 - i / 15),
          phi = i * 0.55;
        const b = [x + r * Math.cos(phi) * sign, y + r * Math.sin(phi)];
        ribbon(out, 'lime', w, a, b, 0.055, 0.068, C.white);
        a = b;
      }
    }
}

const signStrokes = {
  P: [
    [
      [0, 0],
      [0, 1],
      [0.76, 1],
      [0.88, 0.87],
      [0.88, 0.6],
      [0.74, 0.5],
      [0, 0.5],
    ],
  ],
  E: [
    [
      [0.91, 1],
      [0, 1],
      [0, 0],
      [0.91, 0],
    ],
    [
      [0, 0.55],
      [0.74, 0.55],
    ],
  ],
  N: [
    [
      [0, 0],
      [0, 1],
      [0.91, 0],
      [0.91, 1],
    ],
  ],
  H: [
    [
      [0, 0],
      [0, 1],
    ],
    [
      [0.91, 0],
      [0.91, 1],
    ],
    [
      [0, 0.52],
      [0.91, 0.52],
    ],
  ],
  A: [
    [
      [0, 0],
      [0.48, 1],
      [0.93, 0],
    ],
    [
      [0.18, 0.39],
      [0.75, 0.39],
    ],
  ],
};

function penhaSign(out, w, x, y, scale, depth) {
  for (const [i, letter] of [...'PENHA'].entries()) {
    for (const stroke of signStrokes[letter]) {
      const pts = stroke.map(([a, b]) => [x - (i * 1.19 - 2.84 + a) * scale, y + b * scale * 1.08]);
      for (let j = 1; j < pts.length; j++)
        ribbon(out, 'lime', w, pts[j - 1], pts[j], scale * 0.13, depth, C.white);
    }
  }
}

function pitched(out, pts, color) {
  face(out, 'clay', pts, up, color);
}
function roof(out, lod) {
  const pitch = (x0, x1, colour) => {
    pitched(
      out,
      [
        [x0, eaves, G],
        [x1, eaves, G],
        [x1, ridge, middle],
        [x0, ridge, middle],
      ],
      colour,
    );
    pitched(
      out,
      [
        [x0, ridge, middle],
        [x1, ridge, middle],
        [x1, eaves, B],
        [x0, eaves, B],
      ],
      gradeColor(colour, C.tileDark, 0.38),
    );
  };
  const steps = [1, 4, 10, 18][lod];
  for (let i = 0; i < steps; i++)
    pitch(
      mix(L, R, i / steps),
      mix(L, R, (i + 1) / steps),
      gradeColor(C.tile, C.tileDark, 0.28 + 0.21 * Math.sin(i * 1.32)),
    );
  if (lod > 0) block(out, 'clay', L, ridge - 0.028, middle - 0.052, R - L, 0.085, 0.104, C.ridge);
  const low = eaves - 0.22,
    peak = eaves + 3.16,
    a = F + 0.041,
    b = middle - 0.1;
  for (const u of [0.24, 0.5, 0.76].map((f) => mix(L, R, f))) {
    const half = 2.42;
    pitched(
      out,
      [
        [u - half, low, a],
        [u, peak, a],
        [u, peak, b],
        [u - half, low, b],
      ],
      C.tile,
    );
    pitched(
      out,
      [
        [u, peak, a],
        [u + half, low, a],
        [u + half, low, b],
        [u, peak, b],
      ],
      C.tileDark,
    );
    if (lod > 0) block(out, 'clay', u - 0.042, peak - 0.019, a, 0.084, 0.065, b - a, C.ridge);
    gable(out, longFront, u - L, half + 0.035, low, 3.36, lod);
  }
  for (const [wall, u] of [
    [west, (G + B) / 2 - F],
    [east, B - (G + B) / 2],
  ]) {
    const half = (B - G) / 2 + 0.04;
    const tri = [
      [u - half, eaves - 0.058],
      [u + half, eaves - 0.058],
      [u, ridge + 0.025],
    ];
    polygon(out, 'gold', wall, tri, -0.055, C.goldSide);
    gable(out, wall, u, half + 0.044, eaves - 0.065, ridge - eaves + 0.37, lod, true);
    if (wall === west && lod >= 2) penhaSign(out, wall, u, eaves + 2.42, 0.27, 0.062);
  }
}

function frieze(out, w, spans, y, h, lod) {
  panel(out, 'gold', w, 0, w.length, y, y + h, 0.004, C.ochre);
  trimBands(out, w, [y, y + h - 0.1], 0, w.length, lod);
  if (lod > 0)
    for (let i = 1; i < spans.length - 1; i++)
      panel(out, 'lime', w, spans[i] - 0.032, spans[i] + 0.032, y, y + h, 0.035, C.white);
  if (lod >= 2)
    for (let i = 0; i < spans.length - 1; i++) {
      const x = (spans[i] + spans[i + 1]) / 2,
        m = y + h / 2,
        wid = Math.min(0.175, (spans[i + 1] - spans[i]) * 0.19);
      for (const [u, v] of [
        [-wid, 0],
        [wid, 0],
        [0, h * 0.25],
        [0, -h * 0.25],
      ])
        ribbon(out, 'lime', w, [x, m], [x + u, m + v], 0.025, 0.059, C.limeShade);
    }
}

const balconyWidth = 3.69;
const balconyY = firstTop + 0.405;

function balustrade(out, wall, left, right, lod) {
  const bays = [2, 4, 7, 7][lod];
  panel(out, 'lime', wall, left, right, balconyY, balconyY + 0.12, 0.052, C.white);
  panel(out, 'lime', wall, left, right, balconyY + 0.59, balconyY + 0.7, 0.052, C.white);
  for (let j = 0; j < bays; j++) {
    const a = mix(left, right, j / bays),
      b = mix(left, right, (j + 1) / bays);
    ribbon(out, 'lime', wall, [a, balconyY + 0.11], [b, balconyY + 0.61], 0.047, 0.051, C.white);
    if (lod > 0)
      ribbon(out, 'lime', wall, [a, balconyY + 0.61], [b, balconyY + 0.11], 0.047, 0.052, C.white);
  }
  for (const u of [left, right])
    panel(out, 'lime', wall, u - 0.04, u + 0.04, balconyY, balconyY + 0.71, 0.047, C.white);
}

function gallery(out, lod) {
  const f = longFront.length;
  const groundSpans = spans(0.14, f, 14, 0.13),
    highSpans = spans(0.36, f, 11, 0.04);
  archColumns(out, longFront, groundSpans, lod);
  panel(out, 'gold', longFront, 0, 0.14, wallGrade(longFront, 0.14) - 0.14, arcadeTop, 0, C.gold);
  panel(out, 'gold', longFront, f - 0.14, f, wallGrade(longFront, f) - 0.14, arcadeTop, 0, C.gold);
  panel(out, 'gold', longFront, 0, f, arcadeTop, firstTop, 0, C.gold);
  archColumns(out, longFront, highSpans, lod, {
    bottom: arcadeTop + 0.38,
    top: firstTop,
    spring: firstTop - 0.9,
    rise: 0.58,
    live: false,
  });
  frieze(out, longFront, highSpans, arcadeTop + 0.08, 0.42, lod);
  frieze(out, longFront, highSpans, firstTop - 0.04, 0.45, lod);
  panel(
    out,
    'gold',
    longFront,
    balconyWidth,
    f - balconyWidth,
    firstTop + 0.4,
    eaves,
    0,
    C.goldSide,
  );
  trimBands(out, longFront, [eaves - 0.18], balconyWidth, f - balconyWidth, lod);
  panel(out, 'gold', galleryCore, 0, f, arcadeTop, eaves, 0, C.goldSide);
  for (const [a, b] of [
    [0, balconyWidth],
    [f - balconyWidth, f],
  ]) {
    const x = (a + b) * 0.5;
    const deck = [
      [L + a, balconyY, F],
      [L + b, balconyY, F],
      [L + b, balconyY, G],
      [L + a, balconyY, G],
    ];
    face(out, 'sill', deck, up, C.stone);
    face(
      out,
      'lime',
      deck.map(([x, y, z]) => [x, y - 0.12, z]),
      down,
      C.limeShade,
    );
    balustrade(out, longFront, a + 0.05, b - 0.05, lod);
    bay(out, galleryCore, x - 0.46, x + 0.46, balconyY + 0.02, eaves - 0.42, lod);
    panel(out, 'lime', longFront, b - 0.065, b, balconyY, balconyY + 0.72, 0.057, C.limeShade);
  }
  for (const p of [0.24, 0.5, 0.76].map((v) => f * v)) {
    const half = 2.44;
    for (const x of [p - half, p + half])
      panel(out, 'lime', longFront, x - 0.072, x + 0.072, firstTop + 0.39, eaves, 0.052, C.white);
    const xs = Math.abs(p - f / 2) < 0.03 ? [p - 0.73, p + 0.73] : [p];
    for (const x of xs) bay(out, longFront, x - 0.53, x + 0.53, firstTop + 0.61, eaves - 0.43, lod);
  }
  for (const p of [0.369, 0.63].map((v) => f * v)) {
    polygon(
      out,
      'gold',
      longFront,
      [
        [p - 1.61, eaves - 0.16],
        [p + 1.61, eaves - 0.16],
        [p + 0.99, eaves + 0.29],
        [p, eaves + 0.62],
        [p - 0.99, eaves + 0.29],
      ],
      0.018,
      C.gold,
    );
    for (const sign of [-1, 1])
      ribbon(
        out,
        'lime',
        longFront,
        [p, eaves + 0.61],
        [p + sign * 1.49, eaves - 0.08],
        0.09,
        0.04,
        C.white,
      );
    bay(out, longFront, p - 0.35, p + 0.35, firstTop + 0.72, eaves - 0.54, lod);
  }
  panel(out, 'gold', galleryCore, 0, f, foundation, arcadeTop, -0.02, C.soffit);
  const doors = lod >= 2 ? 14 : 7;
  for (let i = 0; i < doors; i++) {
    const x = ((i + 0.5) * f) / doors;
    const y = wallGrade(galleryCore, x) + 0.07;
    bay(
      out,
      galleryCore,
      x - 0.42,
      x + 0.42,
      y,
      Math.min(arcadeTop - 0.16, y + 2.16),
      lod,
      false,
      0.022,
    );
  }
}

function endWalls(out, lod) {
  for (const wall of [west, east]) {
    const len = wall.length,
      split = G - F;
    const galleryAtLeft = wall === west;
    const x0 = galleryAtLeft ? split : 0,
      x1 = galleryAtLeft ? len : len - split;
    const arcades = galleryAtLeft
      ? [0.1, x0, mix(x0, x1, 1 / 3), mix(x0, x1, 2 / 3), len - 0.1]
      : [0.1, mix(x0, x1, 1 / 3), mix(x0, x1, 2 / 3), x1, len - 0.1];
    archColumns(out, wall, arcades, lod, { spring: F0 + 2.0, rise: 0.75, thickness: 0.23 });
    panel(out, 'gold', wall, 0, 0.1, foundation, arcadeTop, 0, C.gold);
    panel(out, 'gold', wall, len - 0.1, len, foundation, arcadeTop, 0, C.gold);
    panel(out, 'timber', wall, x0, x1, foundation, arcadeTop, -0.3, C.greenDeep);
    panel(out, 'gold', wall, 0, len, arcadeTop, firstTop, 0, C.gold);
    panel(out, 'gold', wall, x0, x1, firstTop, eaves, 0, C.goldSide);
    for (const x of [mix(x0, x1, 0.29), mix(x0, x1, 0.71)]) {
      bay(out, wall, x - 0.63, x + 0.63, arcadeTop + 0.54, firstTop - 0.64, lod, false);
      bay(out, wall, x - 0.63, x + 0.63, firstTop + 0.65, eaves - 0.57, lod, false);
      if (lod > 0)
        for (const off of [-1, 1])
          panel(
            out,
            'lime',
            wall,
            x + off * 0.85 - 0.058,
            x + off * 0.85 + 0.058,
            arcadeTop + 0.38,
            eaves - 0.13,
            0.04,
            C.white,
          );
    }
    const gx = galleryAtLeft ? split / 2 : len - split / 2;
    balustrade(out, wall, gx - split * 0.48, gx + split * 0.48, lod);
    bay(out, wall, gx - 0.63, gx + 0.63, arcadeTop + 0.53, firstTop - 0.71, lod, false);
    frieze(out, wall, [0, len * 0.24, len * 0.49, len * 0.74, len], firstTop - 0.12, 0.45, lod);
    trimBands(out, wall, [arcadeTop - 0.06, eaves - 0.19], x0, x1, lod);
    if (wall === west) {
      panel(
        out,
        'timber',
        wall,
        gx - 1.04,
        gx + 1.04,
        arcadeTop + 0.03,
        arcadeTop + 0.49,
        0.079,
        C.greenDeep,
      );
      if (lod >= 2) penhaSign(out, wall, gx, arcadeTop + 0.115, 0.244, 0.085);
    }
  }
  panel(out, 'gold', upperRear, 0, upperRear.length, foundation, eaves, 0, C.goldSide);
  trimBands(out, upperRear, [arcadeTop, firstTop, eaves - 0.15], 0, upperRear.length, lod);
  for (const x of [0.13, 0.26, 0.39, 0.53, 0.67, 0.82, 0.94].map((v) => v * upperRear.length)) {
    bay(out, upperRear, x - 0.41, x + 0.41, arcadeTop + 0.59, firstTop - 0.62, lod);
    if (lod > 0) bay(out, upperRear, x - 0.39, x + 0.39, firstTop + 0.52, eaves - 0.51, lod);
  }
}

function build(out, lod) {
  const sections = lod === 0 ? 6 : 14;
  for (let i = 0; i < sections; i++) {
    const a = mix(L, R, i / sections),
      b = mix(L, R, (i + 1) / sections);
    const pf = (x) => [x, grade(x, F) + 0.09, F];
    const pb = (x) => [x, grade(x, G) + 0.09, G];
    face(out, 'sill', [pf(a), pf(b), pb(b)], up, C.stone);
    face(out, 'sill', [pf(a), pb(b), pb(a)], up, C.stone);
    face(out, 'sill', [[a, foundation, F], [b, foundation, F], pf(b), pf(a)], frontward, C.stone);
  }
  gallery(out, lod);
  endWalls(out, lod);
  roof(out, lod);
  if (lod >= 2)
    for (const y of [arcadeTop, firstTop]) {
      face(
        out,
        'lime',
        [
          [L, y, F + 0.02],
          [R, y, F + 0.02],
          [R, y, G],
          [L, y, G],
        ],
        down,
        C.limeShade,
      );
    }
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
