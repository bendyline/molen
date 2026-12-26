/** His Majesty's Theatre: Federation Classical masonry and the reinstated street verandas. */
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86 },
  stone: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.68, metallic: 0.14 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.76, metallic: 0.08 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.55, metallic: 0.09 },
};
const pale = rgb('e4dbc9');
const cream = rgb('efe7d6');
const shadow = rgb('9f9280');
const foundation = rgb('a99886');
const roof = rgb('797e77');
const roofLight = rgb('a4a5a0');
const wood = rgb('9d8064');
const white = rgb('f1eee6');
const glazing = rgb('556665');
const dark = rgb('2f3a37');
const tau = 2 * Math.PI;
const deckHeights = [4.43, 9.02];
const top = 19.15;
const trimBands = [4.18, 8.78, 13.92, 17.78, 18.42, 19.11];
const at = ([x, z], y) => [x, y, z];

function panel(out, slot, F, a, b, y0, y1, d, color) {
  quad4(out, slot, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), color);
}
function cap(out, slot, points, y, color) {
  const indices = earcut(points.flat(), null, 2);
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((j) => points[j]);
    const normal = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
    if (Math.abs(normal) < 0.00008) continue;
    const [m, n] = normal > 0 ? [b, c] : [c, b];
    tri(out, slot, at(a, y), at(m, y), at(n, y), color);
  }
}
function prism(out, slot, points, base, roofY, tint, capSlot = slot, capColor = tint) {
  const r = outwardRing(points);
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length];
    quad4(out, slot, at(a, base), at(b, base), at(b, roofY), at(a, roofY), tint);
  }
  cap(out, capSlot, r, roofY, capColor);
}

function circular(x, z, r, y, n) {
  return Array.from({ length: n }, (_, i) => [
    x + r * Math.sin((tau * i) / n),
    y,
    z + r * Math.cos((tau * i) / n),
  ]);
}
function column(out, slot, x, z, courses, segments, col) {
  let a = circular(x, z, courses[0][1], courses[0][0], segments);
  for (const [y, rad] of courses.slice(1)) {
    const b = circular(x, z, rad, y, segments);
    for (let i = 0; i < segments; i++) {
      const j = (i + 1) % segments;
      quad4(out, slot, a[i], a[j], b[j], b[i], col);
    }
    a = b;
  }
}

function facadeFloor(face, u) {
  const supports = site.supports.filter((p) => p.face === face.name);
  const i = supports.findIndex((p) => p.u >= u);
  if (i < 1) return (i === -1 ? supports.at(-1) : supports[0]).grade;
  const [a, b] = supports.slice(i - 1, i + 1);
  return a.grade + ((b.grade - a.grade) * (u - a.u)) / (b.u - a.u);
}
function lancet(out, F, x, y, w, h, detail, rich) {
  const half = w / 2,
    spring = y + h * 0.69,
    rise = h * 0.31;
  panel(out, 'glazing', F, x - half, x + half, y, spring, 0.042, glazing);
  const n = detail >= 2 ? 7 : 4;
  const p = (t, e, d) => F.P(x + (half + e) * Math.cos(t), spring + (rise + e) * Math.sin(t), d);
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n,
      b = (Math.PI * (i + 1)) / n;
    tri(out, 'glazing', F.P(x, spring, 0.043), p(a, 0, 0.043), p(b, 0, 0.043), glazing);
    if (detail >= 1)
      quad4(
        out,
        'wall',
        p(a, 0.16, 0.105),
        p(b, 0.16, 0.105),
        p(b, 0, 0.105),
        p(a, 0, 0.105),
        cream,
      );
  }
  if (detail < 1) return;
  panel(out, 'wall', F, x - half - 0.16, x - half, y, spring, 0.105, cream);
  panel(out, 'wall', F, x + half, x + half + 0.16, y, spring, 0.105, cream);
  panel(out, 'wall', F, x - 0.039, x + 0.039, y, spring + rise * 0.8, 0.11, pale);
  if (!rich) return;
  fbox(out, 'stone', F, x - half - 0.3, x + half + 0.3, y - 0.12, y + 0.025, 0.04, 0.27, cream);
  fbox(
    out,
    'wall',
    F,
    x - 0.18,
    x + 0.18,
    spring + rise + 0.01,
    spring + rise + 0.3,
    0.045,
    0.24,
    cream,
  );
}

function pilaster(out, F, u, a, b, detail) {
  fbox(out, 'wall', F, u - 0.24, u + 0.24, a, b, 0.008, 0.28, cream);
  fbox(out, 'wall', F, u - 0.37, u + 0.37, a, a + 0.22, 0.024, 0.39, pale);
  fbox(out, 'wall', F, u - 0.34, u + 0.34, b - 0.3, b, 0.035, 0.43, cream);
  if (detail >= 2) {
    for (let i = -2; i <= 2; i++)
      panel(
        out,
        'stone',
        F,
        u + i * 0.073 - 0.012,
        u + i * 0.073 + 0.012,
        a + 0.22,
        b - 0.34,
        0.286,
        shadow,
      );
    for (const offset of [-0.22, 0.22])
      fbox(
        out,
        'wall',
        F,
        u + offset - 0.087,
        u + offset + 0.087,
        b - 0.41,
        b - 0.21,
        0.28,
        0.49,
        pale,
      );
  }
}

function door(out, wall, door, detail) {
  const { u, width, grade, depth } = door;
  const a = u - width / 2,
    b = u + width / 2;
  const step = grade + 0.12;
  // Continue the local street slope across each sill. The transom and foundation stay level.
  const slope = door.face === 'hay' ? 0.124 : -0.141;
  const F = {
    ...wall,
    P(x, y, d) {
      return wall.P(x, y === step ? y + slope * (x - u) : y, d);
    },
  };
  const d = depth;
  fbox(out, 'stone', F, a - 0.15, b + 0.15, site.foot, step, 0, d, foundation);
  panel(out, 'glazing', F, a, b, step, 3.58, 0.048, dark);
  fbox(out, 'wall', F, a - 0.18, a, step, 3.67, 0.001, 0.185, cream);
  fbox(out, 'wall', F, b, b + 0.18, step, 3.67, 0.001, 0.185, cream);
  fbox(out, 'wall', F, a - 0.19, b + 0.19, 3.55, 3.78, 0.005, 0.27, cream);
  if (detail) {
    panel(out, 'trim', F, a, b, step + 2.52, step + 2.6, 0.105, white);
    const count = detail >= 2 ? 9 : 4;
    for (let i = 1; i < count; i++) {
      const x = a + ((b - a) * i) / count;
      panel(out, 'trim', F, x - 0.021, x + 0.021, step, 3.55, 0.109, white);
    }
  }
}

function pediment(out, F, u, width, crown, arched, detail) {
  const y = 18.75;
  const n = arched ? (detail >= 2 ? 10 : 5) : 2;
  const a = u - width * 0.5;
  const outline = Array.from({ length: n + 1 }, (_, i) => {
    const w = i / n;
    const h = arched ? Math.sin(Math.PI * w) : 1 - Math.abs(2 * w - 1);
    return { u: a + width * w, y: y + (crown - y) * h };
  });
  for (let i = 0; i < n; i++) {
    const [a, b] = outline.slice(i, i + 2);
    if (a.y > y + 0.01)
      tri(out, 'wall', F.P(a.u, y, 0.205), F.P(b.u, y, 0.205), F.P(a.u, a.y, 0.205), pale);
    if (b.y > y + 0.01)
      tri(out, 'wall', F.P(a.u, a.y, 0.205), F.P(b.u, y, 0.205), F.P(b.u, b.y, 0.205), pale);
    quad4(
      out,
      'wall',
      F.P(a.u, a.y - 0.085, 0.3),
      F.P(b.u, b.y - 0.085, 0.3),
      F.P(b.u, b.y, 0.34),
      F.P(a.u, a.y, 0.34),
      cream,
    );
    quad4(
      out,
      'wall',
      F.P(a.u, a.y, 0.34),
      F.P(b.u, b.y, 0.34),
      F.P(b.u, b.y, -0.15),
      F.P(a.u, a.y, -0.15),
      cream,
    );
    if (a.y > y + 0.01)
      tri(out, 'wall', F.P(a.u, y, -0.15), F.P(a.u, a.y, -0.15), F.P(b.u, y, -0.15), pale);
    if (b.y > y + 0.01)
      tri(out, 'wall', F.P(a.u, a.y, -0.15), F.P(b.u, b.y, -0.15), F.P(b.u, y, -0.15), pale);
  }
  if (detail >= 1 && width > 6) {
    const n = 12,
      x = u,
      h = y + 0.91;
    for (let i = 0; i < n; i++) {
      const a = (tau * i) / n,
        b = (tau * (i + 1)) / n;
      tri(
        out,
        'stone',
        F.P(x, h, 0.315),
        F.P(x + 0.46 * Math.cos(a), h + 0.46 * Math.sin(a), 0.315),
        F.P(x + 0.46 * Math.cos(b), h + 0.46 * Math.sin(b), 0.315),
        cream,
      );
    }
  }
}

function urn(out, F, u, detail) {
  const [x, , z] = F.P(u, 0, 0.04);
  const profiles =
    detail >= 2
      ? [
          [19.11, 0.27],
          [19.4, 0.24],
          [19.58, 0.18],
          [19.79, 0.32],
          [20.18, 0.36],
          [20.37, 0.21],
          [20.54, 0.11],
          [20.72, 0.04],
        ]
      : [
          [19.11, 0.25],
          [19.6, 0.21],
          [20.15, 0.33],
          [20.64, 0.1],
        ];
  column(out, 'wall', x, z, profiles, detail >= 2 ? 8 : 5, cream);
}

function facade(out, face, detail) {
  const F = wallFace(face.a, face.b);
  const per = F.length / face.count;
  const front = face.name === 'hay';
  const long = face.name === 'king';
  const useD = site.doors.find((p) => p.face === face.name);
  if (detail || front) {
    for (const y of trimBands) {
      if (!detail && y !== 18.42) continue;
      fbox(
        out,
        'wall',
        F,
        0.014,
        F.length - 0.014,
        y,
        y + 0.15,
        0.008,
        y > 17.4 ? 0.38 : 0.14,
        cream,
      );
    }
  }
  if (useD) door(out, F, useD, detail);
  if (detail) {
    for (let i = 0; i < face.count; i++) {
      const x = (i + 0.5) * per;
      const w = Math.min(2.34, per * 0.63);
      const y = facadeFloor(face, x);
      if (!useD || Math.abs(x - useD.u) > 0.52 * (useD.width + w)) {
        const bottom = Math.min(Math.max(y + 0.33, -5.8), 1.2);
        const windowTop = Math.max(bottom + 1.5, 2.93 + Math.min(0, y) * 0.64);
        fbox(
          out,
          'stone',
          F,
          x - w * 0.5 - 0.13,
          x + w * 0.5 + 0.13,
          bottom - 0.17,
          windowTop + 0.12,
          0.007,
          0.16,
          cream,
        );
        panel(out, 'glazing', F, x - w * 0.5, x + w * 0.5, bottom, windowTop, 0.18, glazing);
        panel(out, 'trim', F, x - 0.04, x + 0.04, bottom, windowTop, 0.191, white);
      }
      lancet(out, F, x, 5.18, w, 2.9, detail, false);
      if (detail >= 2 || i % 2 === 0) lancet(out, F, x, 9.75, w * 0.91, 3.4, detail, false);
      lancet(out, F, x, 14.51, w, 3.15, detail, true);
      if (detail >= 2) {
        const d = 0.52;
        fbox(out, 'wall', F, x - w * 0.68, x + w * 0.68, 14.31, 14.54, 0.012, d, cream);
        fbox(out, 'wall', F, x - w * 0.67, x + w * 0.67, 14.61, 14.74, d - 0.06, d + 0.035, cream);
        for (let j = -3; j <= 3; j++) {
          const a = x + (j * w) / 8;
          fbox(out, 'wall', F, a - 0.039, a + 0.039, 14.51, 15.06, d - 0.045, d + 0.008, cream);
        }
      }
    }
    if (front) {
      for (const factor of [0.255, 0.418, 0.58, 0.743])
        pilaster(out, F, F.length * factor, 4.42, 18.39, detail);
    }
    if (long)
      for (const factor of [0.27, 0.4, 0.6, 0.73])
        pilaster(out, F, F.length * factor, 9.05, 18.38, detail);
  }
  if (front) {
    pediment(out, F, F.length * 0.5, 11.5, 24.6, false, detail);
    pediment(out, F, F.length * 0.16, 6.14, 21.9, true, detail);
    pediment(out, F, F.length * 0.84, 6.14, 21.9, true, detail);
    if (detail)
      for (const factor of [0.042, 0.267, 0.733, 0.958]) urn(out, F, F.length * factor, detail);
  } else if (long) {
    pediment(out, F, F.length * 0.46, 13.4, 23.1, true, detail);
    if (detail) {
      pediment(out, F, F.length * 0.148, 8.28, 21.8, false, detail);
      pediment(out, F, F.length * 0.78, 8.28, 21.55, false, detail);
      for (const factor of [0.032, 0.224, 0.665, 0.943]) urn(out, F, F.length * factor, detail);
    }
  } else {
    pediment(out, F, F.length * 0.51, 5.32, 21.3, false, detail);
    if (detail) for (const factor of [0.088, 0.892]) urn(out, F, F.length * factor, detail);
  }
}

function veranda(out, face, detail) {
  const F = wallFace(face.a, face.b);
  const depth = face.depth;
  const length = F.length;
  const poles = site.supports.filter((p) => p.face === face.name);
  for (const y of deckHeights) {
    fbox(out, 'wall', F, 0, length, y - 0.22, y, 0.015, depth, cream);
    if (detail)
      fbox(
        out,
        'wall',
        F,
        0.003,
        length - 0.003,
        y - 0.11,
        y - 0.032,
        depth - 0.06,
        depth + 0.06,
        pale,
      );
    if (detail >= 2) {
      const a = F.P(0, y + 0.012, 0.107),
        b = F.P(length, y + 0.012, 0.107);
      const c = F.P(length, y + 0.012, depth - 0.055),
        d = F.P(0, y + 0.012, depth - 0.055);
      quad4(out, 'trim', d, c, b, a, wood);
    }
    fbox(out, 'trim', F, 0, length, y + 0.92, y + 1.016, depth - 0.08, depth + 0.019, white);
    if (detail) {
      const count = Math.floor(length / (detail >= 2 ? 0.42 : 1.6));
      for (let i = 0; i < count; i++) {
        const x = (length * (i + 0.5)) / count;
        if (detail >= 3) {
          fbox(
            out,
            'trim',
            F,
            x - 0.026,
            x + 0.026,
            y + 0.02,
            y + 0.93,
            depth - 0.073,
            depth + 0.003,
            white,
          );
        } else {
          panel(out, 'trim', F, x - 0.035, x + 0.035, y + 0.02, y + 0.93, depth - 0.014, white);
          panel(out, 'trim', F, x - 0.035, x + 0.035, y + 0.02, y + 0.93, depth - 0.052, white);
        }
      }
    }
  }
  for (const {
    u,
    d,
    p: [x, z],
    grade,
  } of poles) {
    const n = detail >= 3 ? 8 : detail === 2 ? 6 : 4;
    if (detail === 0 && Math.ceil(u) % 3 === 1) continue;
    if (detail === 1) {
      column(
        out,
        'wall',
        x,
        z,
        [
          [Math.max(site.foot, grade - 0.4), 0.148],
          [13.37, 0.15],
        ],
        5,
        white,
      );
      continue;
    }
    const lengths = [
      [Math.max(site.foot, grade - 0.4), 4.43],
      [4.43, 9.03],
      [9.02, 13.37],
    ];
    for (const [a, b] of lengths) {
      if (detail === 0) {
        fbox(out, 'wall', F, u - 0.104, u + 0.104, a, b, d - 0.1, d + 0.1, white);
        continue;
      }
      const base = Math.min(a + 0.39, b - 0.17);
      const courses =
        detail >= 2
          ? [
              [a, 0.17],
              [base, 0.16],
              [base + 0.12, 0.121],
              [b - 0.28, 0.106],
              [b - 0.13, 0.167],
              [b, 0.182],
            ]
          : [
              [a, 0.14],
              [b - 0.25, 0.105],
              [b, 0.155],
            ];
      column(out, 'wall', x, z, courses, n, white);
    }
  }
  const inner = 13.86,
    outer = 13.4;
  quad4(
    out,
    'roof',
    F.P(0, outer, depth + 0.025),
    F.P(length, outer, depth + 0.025),
    F.P(length, inner, 0.018),
    F.P(0, inner, 0.018),
    roofLight,
  );
  fbox(out, 'trim', F, 0, length, outer - 0.12, outer + 0.009, depth - 0.06, depth + 0.073, white);
  if (detail >= 2) {
    const n = Math.floor(length / 0.54);
    for (let i = 0; i < n; i++) {
      const x = (length * (i + 0.5)) / n;
      fbox(
        out,
        'wall',
        F,
        x - 0.09,
        x + 0.09,
        outer - 0.24,
        outer - 0.11,
        depth - 0.065,
        depth + 0.071,
        cream,
      );
    }
  }
}

function roofscape(out, detail) {
  prism(out, 'wall', site.outline, site.foot, top, pale, 'roof', roof);
  const corner = site.facades[0].b;
  const [x, z] = corner;
  const cornerDepth = site.facades[0].depth;
  const patch = [
    [x, z],
    [x + 2.18, z],
    [x + 2.18, z + cornerDepth],
    [x, z + cornerDepth],
  ];
  for (const y of deckHeights) prism(out, 'wall', patch, y - 0.2, y, cream);
  const [inner, east, outer, south] = patch;
  tri(out, 'roof', at(inner, 13.86), at(south, 13.4), at(outer, 13.4), roofLight);
  tri(out, 'roof', at(inner, 13.86), at(outer, 13.4), at(east, 13.4), roofLight);
  quad4(out, 'trim', at(east, 13.28), at(outer, 13.28), at(outer, 13.4), at(east, 13.4), white);
  quad4(out, 'trim', at(outer, 13.28), at(south, 13.28), at(south, 13.4), at(outer, 13.4), white);
  if (detail >= 1) {
    prism(
      out,
      'wall',
      [
        [-15, -23],
        [14, -23],
        [14, -8],
        [-15, -8],
      ],
      19.1,
      22.4,
      pale,
      'roof',
      roof,
    );
    prism(
      out,
      'wall',
      [
        [-12, -6],
        [10, -6],
        [10, 15],
        [-12, 15],
      ],
      19.1,
      20.14,
      pale,
      'roof',
      roofLight,
    );
    for (const [x, z] of [
      [-6, -18],
      [8, -18],
      [-7, 8],
      [6, 9],
    ]) {
      prism(
        out,
        'trim',
        [
          [x - 1, z - 1],
          [x + 1, z - 1],
          [x + 1, z + 1],
          [x - 1, z + 1],
        ],
        20.1,
        z < -9 ? 23.12 : 20.7,
        roof,
      );
    }
  }
}

function build(out, detail) {
  roofscape(out, detail);
  for (const face of site.facades) {
    facade(out, face, detail);
    veranda(out, face, detail);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
