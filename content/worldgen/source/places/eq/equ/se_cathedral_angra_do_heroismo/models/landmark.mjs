import {
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import plan from '../shelter-plan.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  lime: surface('wall', 'plaster_lime', 0.91),
  cream: surface('trim', 'stone_limestone_raw', 0.88),
  basalt: surface('foundation', 'stone_basalt_raw', 0.98),
  tile: surface('roof', 'tile_ceramic', 0.92),
  china: surface('roof', 'tile_glazed', 0.68),
  metal: surface('trim', 'metal_bronze_cast', 0.8, 0.34),
  glass: surface('window', 'window_grid', 0.64),
  wood: surface('door', 'wood_vertical', 0.94),
};

const c = palette({
  lime: 'efede4',
  cream: 'cba773',
  ledge: 'baa279',
  oldLime: 'dfdbce',
  basalt: '575553',
  shadow: '393a35',
  wood: '47382c',
  glaze: '707b77',
  copper: '655b39',
  bright: 'e7e2cb',
  blue: '688487',
  white: 'e9eddf',
  rim: '9cbabb',
  clay: 'ac6044',
  ridge: 'ba7352',
});
const [U, V] = plan.axis;
const [X, Z] = plan.frontCenter;
const P = (x, y, z) => [X + U[0] * x + V[0] * z, plan.base + y, Z + U[1] * x + V[1] * z];
const vec = (x, y, z) => [U[0] * x + V[0] * z, y, U[1] * x + V[1] * z];
const vertex = (p) => P(...p);
const paint = (a, b, t) => a.map((n, i) => mix(n, b[i], t));
const north = vec(0, 0, -1);
const south = vec(0, 0, 1);
const west = vec(-1, 0, 0);
const east = vec(1, 0, 0);

function poly(out, slot, points, normal, color) {
  face(out, slot, points.map(vertex), normal, color);
}

function box(out, slot, x0, x1, y0, y1, z0, z1, color) {
  if (x1 - x0 < 1e-5 || y1 - y0 < 1e-5 || z1 - z0 < 1e-5) return;
  poly(
    out,
    slot,
    [
      [x0, y0, z0],
      [x1, y0, z0],
      [x1, y1, z0],
      [x0, y1, z0],
    ],
    north,
    color,
  );
  poly(
    out,
    slot,
    [
      [x0, y0, z1],
      [x1, y0, z1],
      [x1, y1, z1],
      [x0, y1, z1],
    ],
    south,
    color,
  );
  poly(
    out,
    slot,
    [
      [x0, y0, z0],
      [x0, y0, z1],
      [x0, y1, z1],
      [x0, y1, z0],
    ],
    west,
    color,
  );
  poly(
    out,
    slot,
    [
      [x1, y0, z0],
      [x1, y0, z1],
      [x1, y1, z1],
      [x1, y1, z0],
    ],
    east,
    color,
  );
  poly(
    out,
    slot,
    [
      [x0, y0, z1],
      [x1, y0, z1],
      [x1, y0, z0],
      [x0, y0, z0],
    ],
    vec(0, -1, 0),
    color,
  );
  poly(
    out,
    slot,
    [
      [x0, y1, z1],
      [x1, y1, z1],
      [x1, y1, z0],
      [x0, y1, z0],
    ],
    up,
    color,
  );
}

function frame(origin, dir, side) {
  return {
    p: (x, y, inset = 0) => [
      origin[0] + dir[0] * x - side[0] * inset,
      y,
      origin[1] + dir[1] * x - side[1] * inset,
    ],
    facing: vec(side[0], 0, side[1]),
  };
}

function panel(out, frame, slot, x0, x1, y0, y1, color, inset = 0) {
  if (x1 - x0 < 1e-5 || y1 - y0 < 1e-5) return;
  const p = frame.p;
  poly(
    out,
    slot,
    [p(x0, y0, inset), p(x1, y0, inset), p(x1, y1, inset), p(x0, y1, inset)],
    frame.facing,
    color,
  );
}

function arcs(x, r, s, n) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = (Math.PI * i) / n;
    return [x - r * Math.cos(t), s + r * Math.sin(t)];
  });
}

function archWall(
  out,
  f,
  a,
  b,
  y0,
  y1,
  holes,
  level,
  {
    baseSlot = 'lime',
    baseColor = c.lime,
    ringSlot = 'cream',
    ringColor = c.cream,
    thickness = 0.22,
    depth = 0.9,
  } = {},
) {
  let left = a;
  const count = [5, 8, 12, 18][level];
  const at = f.p;
  for (const { x, r, bottom, spring } of holes) {
    const l = x - r,
      j = x + r;
    panel(out, f, baseSlot, left, l, y0, y1, baseColor);
    panel(out, f, baseSlot, l, j, y0, bottom, baseColor);
    const path = arcs(x, r, spring, count);
    for (let i = 0; i < count; i++) {
      const [u, v] = path[i],
        [p, q] = path[i + 1];
      poly(out, baseSlot, [at(u, v), at(p, q), at(p, y1), at(u, y1)], f.facing, baseColor);
      poly(
        out,
        ringSlot,
        [at(u, v, -0.004), at(p, q, -0.004), at(p, q, depth), at(u, v, depth)],
        f.facing,
        c.ledge,
      );
    }
    for (const edge of [l, j]) {
      poly(
        out,
        ringSlot,
        [at(edge, bottom), at(edge, spring), at(edge, spring, depth), at(edge, bottom, depth)],
        f.facing,
        c.ledge,
      );
    }
    const rim = arcs(x, r + thickness, spring, count);
    for (let i = 0; i < count; i++) {
      const outer = level < 2 ? ringColor : paint(ringColor, c.ledge, 0.12 * ((i + 1) % 3));
      poly(
        out,
        ringSlot,
        [
          at(...path[i], -0.06),
          at(...path[i + 1], -0.06),
          at(...rim[i + 1], -0.06),
          at(...rim[i], -0.06),
        ],
        f.facing,
        outer,
      );
    }
    panel(out, f, ringSlot, l - thickness, l, bottom, spring, ringColor, -0.06);
    panel(out, f, ringSlot, j, j + thickness, bottom, spring, ringColor, -0.06);
    left = j;
  }
  panel(out, f, baseSlot, left, b, y0, y1, baseColor);
}

function windowSet(out, f, a, b, y0, y1, holes, level) {
  const at = f.p;
  let left = a;
  for (const { x, width, y, height, door = false } of holes) {
    const l = x - width / 2,
      r = x + width / 2,
      bottom = y,
      top = y + height;
    panel(out, f, 'lime', left, l, y0, y1, c.lime);
    panel(out, f, 'lime', l, r, y0, bottom, c.lime);
    panel(out, f, 'lime', l, r, top, y1, c.lime);
    const t = 0.31;
    panel(out, f, 'cream', l - t, l, bottom - t, top + t, c.cream, -0.026);
    panel(out, f, 'cream', r, r + t, bottom - t, top + t, c.cream, -0.026);
    panel(out, f, 'cream', l, r, top, top + t, c.cream, -0.03);
    panel(out, f, 'cream', l, r, bottom - t, bottom, c.cream, -0.03);
    const d = door ? 0.28 : 0.47;
    if (level >= 1) {
      for (const edge of [l, r]) {
        poly(
          out,
          'cream',
          [at(edge, bottom), at(edge, top), at(edge, top, d), at(edge, bottom, d)],
          f.facing,
          c.ledge,
        );
      }
      poly(
        out,
        'cream',
        [at(l, bottom), at(r, bottom), at(r, bottom, d), at(l, bottom, d)],
        up,
        c.ledge,
      );
      poly(
        out,
        'cream',
        [at(l, top), at(r, top), at(r, top, d), at(l, top, d)],
        vec(0, -1, 0),
        c.ledge,
      );
    }
    panel(out, f, door ? 'wood' : 'glass', l, r, bottom, top, door ? c.wood : c.glaze, d);
    left = r;
  }
  panel(out, f, 'lime', left, b, y0, y1, c.lime);
}

function blockLedge(out, x0, x1, y, z0, z1, factor = 1) {
  box(
    out,
    'cream',
    x0 - 0.16 * factor,
    x1 + 0.16 * factor,
    y - 0.22,
    y,
    z0 - 0.16 * factor,
    z1 + 0.16 * factor,
    c.cream,
  );
  box(
    out,
    'cream',
    x0 - 0.33 * factor,
    x1 + 0.33 * factor,
    y,
    y + 0.22,
    z0 - 0.3 * factor,
    z1 + 0.3 * factor,
    c.ledge,
  );
}

function lathe(out, slot, center, profile, sides, color) {
  const [x, z] = center;
  const ring = (i, [y, r]) => [
    x + r * Math.cos((i / sides) * Math.PI * 2),
    y,
    z + r * Math.sin((i / sides) * Math.PI * 2),
  ];
  for (let j = 1; j < profile.length; j++) {
    for (let i = 0; i < sides; i++) {
      const t = ((i + 0.5) / sides) * 2 * Math.PI;
      const target = vec(Math.cos(t), 0, Math.sin(t));
      poly(
        out,
        slot,
        [
          ring(i, profile[j - 1]),
          ring(i + 1, profile[j - 1]),
          ring(i + 1, profile[j]),
          ring(i, profile[j]),
        ],
        target,
        color,
      );
    }
  }
  poly(
    out,
    slot,
    Array.from({ length: sides }, (_, i) => ring(i, profile.at(-1))),
    up,
    color,
  );
}

function roof(out, x0, x1, z0, z1, edgeY, ridgeY, level) {
  const x = (x0 + x1) / 2;
  for (const [e, normal] of [
    [x0, west],
    [x1, east],
  ]) {
    poly(
      out,
      'tile',
      [
        [e, edgeY, z0],
        [e, edgeY, z1],
        [x, ridgeY, z1],
        [x, ridgeY, z0],
      ],
      normal,
      c.clay,
    );
    if (level >= 2) {
      const n = Math.ceil((z1 - z0) / 1.45);
      const step = (z1 - z0) / n;
      for (let i = 1; i < n; i++) {
        const a = z0 + i * step,
          b = a + 0.09;
        poly(
          out,
          'tile',
          [
            [e, edgeY + 0.027, a],
            [e, edgeY + 0.027, b],
            [x, ridgeY + 0.027, b],
            [x, ridgeY + 0.027, a],
          ],
          up,
          i % 3 === 0 ? c.ridge : c.clay,
        );
      }
    }
  }
  for (const [z, n] of [
    [z0, north],
    [z1, south],
  ]) {
    poly(
      out,
      'lime',
      [
        [x0, edgeY, z],
        [x1, edgeY, z],
        [x, ridgeY, z],
      ],
      n,
      c.lime,
    );
  }
  if (level >= 1)
    box(out, 'tile', x - 0.075, x + 0.075, ridgeY - 0.016, ridgeY + 0.115, z0, z1, c.ridge);
}

function foundation(out, level) {
  for (const points of plan.foundation) {
    const stride = level === 0 ? 6 : level === 1 ? 4 : level === 2 ? 2 : 1;
    for (let i = 0; i < points.length - 1; i += stride) {
      const a = points[i],
        b = points[Math.min(points.length - 1, i + stride)];
      const [x, z] = a.position,
        [u, v] = b.position;
      const front = Math.max(z, v) < 0.03;
      const bottom0 = a.ground - plan.base - 0.23,
        bottom1 = b.ground - plan.base - 0.23;
      const n = vec(v - z, 0, x - u);
      const top = front ? 0.06 : 0.14;
      const ks = front ? c.basalt : paint(c.lime, c.ledge, 0.18);
      poly(
        out,
        front ? 'basalt' : 'lime',
        [
          [x, bottom0, z],
          [u, bottom1, v],
          [u, top, v],
          [x, top, z],
        ],
        n,
        ks,
      );
      if (!front)
        poly(
          out,
          'lime',
          [
            [x, top, z],
            [u, top, v],
            [u * 0.992, top, v * 0.994],
            [x * 0.992, top, z * 0.994],
          ],
          up,
          ks,
        );
      if (!front) {
        const p = P(x, bottom0, z),
          q = P(u, bottom1, v),
          r = P(u, bottom1 + 0.52, v),
          s = P(x, bottom0 + 0.52, z);
        const d = n.map((xx) => xx * 0.0016);
        face(
          out,
          'basalt',
          [p, q, r, s].map((a) => a.map((v, i) => v + d[i])),
          n,
          c.basalt,
        );
      }
    }
  }
  const levels = plan.vestibuleLevels;
  for (let i = 0; i < levels.length - 1; i++) {
    const z0 = [-0.95, -0.68, -0.35][i];
    const z1 = [-0.68, -0.35, 0.72][i];
    const h = mix(levels[i] - plan.base, -0.025, 0.84);
    box(out, 'basalt', -6.53, 6.53, h - 0.29, h, z0, z1, c.basalt);
  }
}

function nave(out, level) {
  const rs = frame([15.54, 7.1], [0, 1], [1, 0]);
  const ls = frame([-15.54, 7.1], [0, 1], [-1, 0]);
  const end = frame([0, 65.42], [1, 0], [0, 1]);
  const y = 12.06;
  const windows = Array.from({ length: 6 }, (_, i) => ({
    x: 3.9 + 8.41 * i,
    width: 1.42,
    y: 6.2,
    height: 3.18,
  }));
  windowSet(out, rs, 0, 42.82, 0.04, y, windows.slice(0, 5), level);
  panel(out, rs, 'lime', 42.82, 58.25, 8.65, 12.06, c.lime);
  windowSet(
    out,
    ls,
    0,
    58.25,
    0.04,
    y,
    [...windows, { x: 54.5, width: 1.64, y: 4.62, height: 3.14 }],
    level,
  );
  windowSet(
    out,
    end,
    -15.33,
    15.8,
    -0.02,
    y,
    [
      { x: -11.2, width: 1.3, y: 3.5, height: 3.05 },
      { x: -8.43, width: 1.46, y: 7.06, height: 3.2 },
      { x: 1.96, width: 1.41, y: 7.06, height: 3.11 },
      { x: 9.8, width: 1.38, y: 3.75, height: 2.64 },
    ],
    level,
  );
  box(out, 'lime', -15.52, 15.57, 0.12, 12.05, 7.03, 7.13, c.lime);
  roof(out, -15.72, 15.72, 6.98, 65.42, y, 18.28, level);
  box(out, 'cream', -15.77, 15.77, 11.89, 12.14, 7.13, 7.48, c.cream);
  for (const x of [-15.59, 15.59]) {
    box(out, 'cream', x - 0.12, x + 0.12, 11.75, 12.16, 7.12, x < 0 ? 65.35 : 49.81, c.cream);
  }
  box(out, 'cream', -15.63, 15.61, 11.72, 12.19, 65.33, 65.56, c.cream);
  if (level >= 2) {
    windowSet(
      out,
      frame([0, 65.43], [1, 0], [0, 1]),
      -0.86,
      0.86,
      13.38,
      16.54,
      [{ x: 0, width: 1.12, y: 14.1, height: 1.37 }],
      level,
    );
  }
  cross(out, [0, 18.28, 65.4], 1.25, 'metal', c.copper);
}

function sacristy(out, level) {
  const x0 = 15.5,
    x1 = 23.08,
    z0 = 50.17,
    z1 = 65.29;
  const f = frame([x1, z0], [0, 1], [1, 0]),
    g = frame([0, z1], [1, 0], [0, 1]);
  const bottom = -0.1,
    top = 8.7;
  windowSet(
    out,
    f,
    0,
    15.12,
    bottom,
    top,
    [
      { x: 1.22, width: 1.37, y: 2.05, height: 2.36, door: true },
      { x: 7.6, width: 1.12, y: 4.92, height: 2.05 },
      { x: 11.35, width: 1.13, y: 4.92, height: 2.05 },
    ],
    level,
  );
  windowSet(
    out,
    g,
    x0,
    x1,
    bottom,
    top,
    [
      { x: 18.3, width: 1.54, y: 5.62, height: 2.3 },
      { x: 20.45, width: 1.28, y: 0.45, height: 3.25, door: true },
    ],
    level,
  );
  poly(
    out,
    'lime',
    [
      [x0, bottom, z0],
      [x1, bottom, z0],
      [x1, top, z0],
      [x0, top, z0],
    ],
    north,
    c.lime,
  );
  roof(out, x0 - 0.12, x1 + 0.14, z0, z1 + 0.14, top, 11.1, level);
  blockLedge(out, x0, x1, 8.58, z0, z1, 0.58);
  for (const z of [50.38, 58.09, 65.17]) {
    box(out, 'basalt', 22.88, 23.2, -0.04, 8.57, z - 0.24, z + 0.24, c.basalt);
    lathe(
      out,
      'cream',
      [22.87, z],
      [
        [8.88, 0.31],
        [9.09, 0.29],
        [9.39, 0.16],
        [9.69, 0.09],
      ],
      level >= 2 ? 10 : 6,
      c.cream,
    );
  }
  if (level >= 1) {
    const loggia = frame([x0 + 0.22, z0 + 0.02], [1, 0], [0, -1]);
    archWall(
      out,
      loggia,
      0,
      6.46,
      0.32,
      5.4,
      [
        { x: 1.65, r: 1.02, bottom: 0.32, spring: 2.69 },
        { x: 4.75, r: 1.03, bottom: 0.32, spring: 2.69 },
      ],
      level,
      { thickness: 0.2, depth: 0.61 },
    );
  }
}

function sacristyStair(out, level) {
  const near = 51.05,
    far = 65.1,
    x0 = 23.105,
    x1 = 24.73;
  const first = plan.sacristyStairGrade - plan.base - 0.14,
    top = 2.06;
  const n = level === 0 ? 3 : level === 1 ? 9 : 29;
  for (let i = 0; i < n; i++) {
    const f = i / n,
      t = (i + 1) / n;
    const y = mix(first, top, t);
    const a = mix(far, near, f),
      b = mix(far, near, t);
    box(out, 'basalt', x0, x1, mix(first, top, f) - 0.055, y, b, a, c.basalt);
  }
  const cheek = 0.24;
  poly(
    out,
    'lime',
    [
      [x1, first - 0.2, far],
      [x1, first + 0.22, far],
      [x1, top + 0.35, near],
      [x1, first - 0.2, near],
    ],
    east,
    c.lime,
  );
  poly(
    out,
    'lime',
    [
      [x1 - cheek, first - 0.2, far],
      [x1 - cheek, first + 0.22, far],
      [x1 - cheek, top + 0.35, near],
      [x1 - cheek, first - 0.2, near],
    ],
    west,
    c.lime,
  );
  poly(
    out,
    'cream',
    [
      [x1, first + 0.22, far],
      [x1, top + 0.35, near],
      [x1 - cheek, top + 0.35, near],
      [x1 - cheek, first + 0.22, far],
    ],
    up,
    c.ledge,
  );
  box(out, 'basalt', x0, x1, top - 0.26, top, near - 0.38, near + 0.54, c.basalt);
}

function cross(out, [x, y, z], height, slot, color) {
  const w = height * 0.061;
  box(out, slot, x - w, x + w, y, y + height, z - w, z + w, color);
  box(
    out,
    slot,
    x - height * 0.3,
    x + height * 0.3,
    y + 0.59 * height,
    y + 0.68 * height,
    z - w,
    z + w,
    color,
  );
}

function bell(out, x, z, bottom, scale, level) {
  lathe(
    out,
    'metal',
    [x, z],
    [
      [bottom, 0.91 * scale],
      [bottom + 0.16 * scale, 0.91 * scale],
      [bottom + 0.28 * scale, 0.648 * scale],
      [bottom + 0.58 * scale, 0.5 * scale],
      [bottom + 1.26 * scale, 0.42 * scale],
      [bottom + 1.44 * scale, 0.29 * scale],
    ],
    [8, 12, 18, 24][level],
    c.copper,
  );
  if (level >= 2)
    lathe(
      out,
      'metal',
      [x, z],
      [
        [bottom - 0.26 * scale, 0.06 * scale],
        [bottom + 0.07 * scale, 0.17 * scale],
      ],
      10,
      c.copper,
    );
}
function steeple(out, x, z, level) {
  const base = 27.5,
    full = 7.6;
  const profile = [
    [0, 2.53],
    [0.12, 2.1],
    [0.3, 1.68],
    [0.48, 1.22],
    [0.665, 0.76],
    [0.85, 0.37],
    [1, 0.083],
  ];
  const radius = (h) => {
    for (let i = 1; i < profile.length; i++) {
      const [f, r] = profile[i - 1],
        [g, s] = profile[i];
      if (h <= g) return mix(r, s, (h - f) / (g - f));
    }
    return profile.at(-1)[1];
  };
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  const y = (i, k) => [base + full * i, k * radius(i)];
  for (let j = 0; j < 4; j++) {
    const a = corners[j],
      b = corners[(j + 1) % 4];
    const n = vec(a[0] + b[0], 0, a[1] + b[1]);
    const p = (u, v) => {
      const [h, s] = y(v, 1);
      return [x + mix(a[0], b[0], u) * s, h, z + mix(a[1], b[1], u) * s];
    };
    const rows = [9, 17, 33, 43][level];
    for (let k = 0; k < rows; k++) {
      const f = k / rows,
        g = (k + 1) / rows;
      const step = level >= 1 ? 0.37 / rows : 0;
      const m = j % 2 === 0 ? f + step : f;
      const w = j % 2 === 0 ? g + step : g;
      const f1 = k === 0 ? f : m,
        g1 = k === rows - 1 ? g : w;
      const tint = k % 2 === 0 ? c.blue : c.white;
      poly(out, 'china', [p(0, f), p(0.5, f1), p(0.5, g1), p(0, g)], n, tint);
      poly(out, 'china', [p(0.5, f1), p(1, f), p(1, g), p(0.5, g1)], n, tint);
    }
  }
  lathe(
    out,
    'metal',
    [x, z],
    [
      [35.08, 0.096],
      [35.24, 0.28],
      [35.51, 0.3],
      [35.75, 0.16],
      [36.04, 0.075],
    ],
    level >= 2 ? 12 : 7,
    c.copper,
  );
  if (level >= 2) cross(out, [x, 36.03, z], 0.9, 'metal', c.copper);
}

function tower(out, center, level) {
  const half = 3.59,
    d = 7.21;
  const x0 = center - half,
    x1 = center + half;
  const front = frame([center, 0.025], [1, 0], [0, -1]);
  const left = frame([x0, d / 2], [0, 1], [-1, 0]);
  const right = frame([x1, d / 2], [0, 1], [1, 0]);
  const back = frame([center, d], [1, 0], [0, 1]);
  for (const f of [front, left, right, back]) {
    windowSet(
      out,
      f,
      -half,
      half,
      0.025,
      6.44,
      [{ x: 0, width: 1.18, y: 4.2, height: 1.05 }],
      level,
    );
    windowSet(
      out,
      f,
      -half,
      half,
      6.44,
      13.05,
      [{ x: 0, width: 1.47, y: 8.31, height: 2.0 }],
      level,
    );
    archWall(
      out,
      f,
      -half,
      half,
      13.05,
      21.26,
      [{ x: 0, r: 1.38, bottom: 14.6, spring: 18.88 }],
      level,
      { thickness: 0.26, depth: 0.74 },
    );
    archWall(
      out,
      f,
      -half,
      half,
      21.45,
      26.38,
      [
        { x: -1.65, r: 0.59, bottom: 22.58, spring: 24.33 },
        { x: 0, r: 0.59, bottom: 22.58, spring: 24.43 },
        { x: 1.65, r: 0.59, bottom: 22.58, spring: 24.33 },
      ],
      level,
      { thickness: 0.17, depth: 0.58 },
    );
  }
  const z = d / 2;
  for (const x of [x0, x1]) {
    for (const zz of [0.06, d - 0.035]) {
      box(out, 'cream', x - 0.26, x + 0.26, 0.05, 26.44, zz - 0.26, zz + 0.26, c.cream);
      box(out, 'cream', x - 0.42, x + 0.42, 26.41, 26.97, zz - 0.42, zz + 0.42, c.ledge);
      if (level >= 1)
        lathe(
          out,
          'cream',
          [x, zz],
          [
            [27.0, 0.29],
            [27.29, 0.28],
            [27.51, 0.24],
            [27.74, 0.15],
            [27.91, 0.09],
          ],
          level >= 2 ? 11 : 6,
          c.cream,
        );
    }
  }
  for (const y of [13.11, 21.42, 26.54]) blockLedge(out, x0, x1, y, 0.06, d, 1.08);
  box(out, 'basalt', x0 - 0.045, x1 + 0.045, -0.035, 0.56, 0.025, d + 0.055, c.basalt);
  box(out, 'cream', center - 2.76, center + 2.76, 26.7, 27.57, z - 2.76, z + 2.76, c.cream);
  for (const [y, size] of [
    [16.24, 1],
    [23.23, 0.62],
  ]) {
    bell(out, center, z, y, size, level);
    if (level >= 1)
      box(
        out,
        'wood',
        center - 3.09,
        center + 3.09,
        y + 1.55 * size,
        y + 1.74 * size,
        z - 0.22,
        z + 0.22,
        c.wood,
      );
  }
  if (level >= 2)
    for (const x of [center - 1.66, center + 1.66]) bell(out, x, z, 23.19, 0.42, level);
  steeple(out, center, z, level);
}

function clock(out, level) {
  const f = frame([0, -0.154], [1, 0], [0, -1]);
  const at = f.p;
  const xs = [-7.98, -6.96, -5.8, -4.46, -3.32, 3.32, 4.46, 5.8, 6.96, 7.98];
  const highs = [14.92, 15.82, 15.49, 16.2, 20.38, 20.38, 16.2, 15.49, 15.82, 14.92];
  for (let i = 0; i < xs.length - 1; i++) {
    const x = xs[i],
      q = xs[i + 1],
      y = highs[i],
      z = highs[i + 1];
    poly(out, 'cream', [at(x, 13.21), at(q, 13.21), at(q, z), at(x, y)], f.facing, c.cream);
    poly(
      out,
      'lime',
      [at(q, 13.21, 0.58), at(x, 13.21, 0.58), at(x, y, 0.58), at(q, z, 0.58)],
      south,
      c.oldLime,
    );
    const top = [at(x, y, -0.08), at(q, z, -0.08), at(q, z, 0.58), at(x, y, 0.58)];
    poly(out, 'cream', top, up, c.cream);
    if (level >= 1)
      poly(
        out,
        'cream',
        [at(x, y - 0.17, -0.093), at(q, z - 0.17, -0.093), at(q, z, -0.093), at(x, y, -0.093)],
        f.facing,
        c.ledge,
      );
  }
  for (const x of [-3.3, 3.3])
    box(out, 'cream', x - 0.23, x + 0.23, 13.22, 20.42, -0.35, 0.62, c.cream);
  for (const y of [13.28, 14.31, 19.95, 20.31])
    box(out, 'cream', -3.72, 3.72, y - 0.12, y + 0.1, -0.46, 0.66, c.ledge);
  for (const y of [14.65, 19.21]) {
    box(out, 'cream', -3.27, 3.27, y - 0.048, y + 0.045, -0.368, -0.139, c.bright);
  }
  const center = 17.66;
  panel(out, f, 'china', -1.94, 1.94, center - 1.96, center + 1.96, c.rim, -0.24);
  const N = [14, 24, 36, 52][level];
  const radial = (r, i) =>
    at(r * Math.sin((i / N) * 2 * Math.PI), center + r * Math.cos((i / N) * 2 * Math.PI), -0.266);
  const ring = (r, i, j) => [radial(r, i), radial(r, j)];
  for (let i = 0; i < N; i++) {
    const [a, b] = ring(1.65, i, i + 1),
      [c1, d] = ring(1.48, i, i + 1);
    poly(out, 'china', [a, b, d, c1], f.facing, c.blue);
    poly(out, 'china', [c1, d, at(0, center, -0.265)], f.facing, c.bright);
  }
  function hand(t, lo, hi, thick) {
    const c1 = Math.cos(t),
      s = Math.sin(t);
    const v = (r, b) => at(s * r + c1 * b, center + c1 * r - s * b, -0.304);
    poly(
      out,
      'metal',
      [v(lo, -thick), v(hi, -thick), v(hi, thick), v(lo, thick)],
      f.facing,
      c.shadow,
    );
  }
  for (let i = 0; i < 12; i++) hand((i * Math.PI) / 6, 1.19, 1.38, i % 3 === 0 ? 0.065 : 0.042);
  hand(1.02, -0.14, 0.98, 0.045);
  hand(-1.03, -0.16, 1.07, 0.033);
  if (level >= 2) {
    for (const x of [-5.98, 5.98]) {
      for (let j = 0; j < 36; j++) {
        const t = (j / 35) * 1.7 * Math.PI,
          r = 0.08 + (0.55 * j) / 35;
        const q = ((j + 1) / 35) * 1.7 * Math.PI,
          s = 0.08 + (0.55 * (j + 1)) / 35;
        const p = (t, r) => at(x + r * Math.cos(t), 15.83 + r * Math.sin(t), -0.205);
        poly(
          out,
          'cream',
          [p(t, r - 0.035), p(q, s - 0.035), p(q, s + 0.035), p(t, r + 0.035)],
          f.facing,
          c.ledge,
        );
      }
    }
  }
}

function campanile(out, level) {
  const z = 0.66;
  const front = frame([0, -0.126], [1, 0], [0, -1]);
  const back = frame([0, 1.48], [1, 0], [0, 1]);
  for (const f of [front, back])
    archWall(
      out,
      f,
      -1.83,
      1.83,
      20.43,
      24.35,
      [{ x: 0, r: 0.83, bottom: 20.95, spring: 23.15 }],
      level,
      { thickness: 0.2, depth: 0.46 },
    );
  for (const x of [-1.84, 1.84])
    box(out, 'cream', x - 0.13, x + 0.13, 20.38, 24.36, -0.15, 1.52, c.cream);
  blockLedge(out, -1.86, 1.86, 24.55, -0.15, 1.54, 0.58);
  roof(out, -2.06, 2.06, -0.21, 1.6, 24.77, 25.62, 0);
  bell(out, 0, z, 21.49, 0.56, level);
  cross(out, [0, 25.64, 0.52], 2.59, 'metal', c.copper);
}

function entrance(out, level) {
  const y0 = 0.02;
  const a = 7.9;
  const f = frame([0, 0.04], [1, 0], [0, -1]);
  archWall(
    out,
    f,
    -a,
    a,
    y0,
    7.73,
    [
      { x: -4.45, r: 1.715, bottom: y0, spring: 4.34 },
      { x: 0, r: 1.715, bottom: y0, spring: 4.34 },
      { x: 4.45, r: 1.715, bottom: y0, spring: 4.34 },
    ],
    level,
    { ringSlot: 'basalt', ringColor: c.basalt, thickness: 0.42, depth: 1.78 },
  );
  windowSet(
    out,
    f,
    -a,
    a,
    7.73,
    13.19,
    [
      { x: -4.32, width: 1.15, y: 9.47, height: 1.03 },
      { x: 0, width: 1.55, y: 8.58, height: 2.65 },
      { x: 4.32, width: 1.15, y: 9.48, height: 1.04 },
    ],
    level,
  );
  box(out, 'cream', -7.93, 7.93, 7.47, 7.72, -0.33, 0.22, c.cream);
  for (const x of [-7.98, 7.98])
    box(out, 'cream', x - 0.25, x + 0.25, 0.03, 13.28, -0.27, 0.3, c.cream);
  const back = frame([0, 2.13], [1, 0], [0, -1]);
  windowSet(
    out,
    back,
    -a,
    a,
    0.022,
    7.84,
    [
      { x: -4.45, width: 2.72, y: 0.018, height: 3.61, door: true },
      { x: 0, width: 2.74, y: 0.018, height: 3.61, door: true },
      { x: 4.45, width: 2.72, y: 0.018, height: 3.61, door: true },
    ],
    level,
  );
  if (level >= 2)
    for (const x of [-6.5, -2.22, 2.22, 6.5]) {
      lathe(
        out,
        'basalt',
        [x, -0.078],
        [
          [0.055, 0.39],
          [0.38, 0.39],
          [0.46, 0.31],
          [0.59, 0.257],
          [3.98, 0.257],
          [4.28, 0.39],
          [4.44, 0.38],
        ],
        level === 3 ? 16 : 10,
        c.basalt,
      );
    }
  box(out, 'lime', -8.06, 8.06, 7.61, 12.24, 1.06, 7.24, c.lime);
  box(out, 'cream', -8.05, 8.05, 12.99, 13.29, -0.34, 0.62, c.cream);
}

function distant(out, level) {
  foundation(out, level);
  box(out, 'lime', -15.54, 15.54, 0.02, 12.1, 0.03, 65.41, c.lime);
  roof(out, -15.63, 15.63, 6.96, 65.42, 12.1, 18.28, 0);
  box(out, 'lime', 15.48, 23.18, 0.02, 8.71, 50.17, 65.31, c.lime);
  roof(out, 15.45, 23.26, 50.12, 65.37, 8.7, 11.1, 0);
  const f = frame([0, -0.1], [1, 0], [0, -1]);
  for (const x of [-4.45, 0, 4.45]) {
    const rim = arcs(x, 1.72, 4.35, level === 0 ? 5 : 8);
    panel(out, f, 'basalt', x - 1.72, x + 1.72, 0.025, 4.35, c.shadow);
    for (let i = 0; i < rim.length - 1; i++)
      poly(out, 'basalt', [f.p(x, 4.35), f.p(...rim[i]), f.p(...rim[i + 1])], f.facing, c.shadow);
    if (level === 1) panel(out, f, 'glass', x - 0.53, x + 0.53, 9.2, 10.91, c.glaze);
  }
  for (const x of [-11.95, 11.95]) {
    const x0 = x - 3.59,
      x1 = x + 3.59;
    box(out, 'lime', x0, x1, 0.03, 26.66, 0.025, 7.21, c.lime);
    for (const y of [13.22, 21.4, 26.45]) {
      if (level === 0)
        box(out, 'cream', x0 - 0.22, x1 + 0.22, y - 0.07, y + 0.26, -0.15, 7.43, c.cream);
      else blockLedge(out, x0, x1, y, 0.04, 7.21);
    }
    for (const t of [x0, x1])
      box(out, 'cream', t - 0.19, t + 0.19, 0.03, 26.55, -0.11, 0.14, c.cream);
    const side = frame([x, -0.017], [1, 0], [0, -1]);
    panel(out, side, 'basalt', -1.37, 1.37, 14.77, 19.99, c.shadow);
    for (const o of [-1.65, 0, 1.65])
      panel(out, side, 'basalt', o - 0.6, o + 0.6, 22.58, 24.75, c.shadow);
    if (level === 0) {
      for (const [i, [u, v]] of [
        [0, [-1, -1]],
        [1, [1, -1]],
        [2, [1, 1]],
        [3, [-1, 1]],
      ]) {
        const [p, q] = [
          [1, -1],
          [1, 1],
          [-1, 1],
          [-1, -1],
        ][i];
        poly(
          out,
          'china',
          [
            [x + u * 2.52, 27.49, 3.61 + v * 2.52],
            [x + p * 2.52, 27.49, 3.61 + q * 2.52],
            [x, 35.12, 3.61],
          ],
          vec(u + p, 0, v + q),
          c.blue,
        );
      }
    } else {
      steeple(out, x, 3.61, 1);
      for (const z of [7.7, 16.6, 24.8, 33.2, 41.4]) {
        for (const dir of [-1, 1]) {
          const side = frame([dir * 15.55, z], [0, 1], [dir, 0]);
          panel(out, side, 'cream', -0.91, 0.91, 6.14, 9.63, c.cream);
          panel(out, side, 'glass', -0.58, 0.58, 6.56, 9.22, c.glaze, -0.01);
        }
      }
    }
  }
  clock(out, level);
  campanile(out, level);
}
function build(out, level) {
  foundation(out, level);
  nave(out, level);
  sacristy(out, level);
  sacristyStair(out, level);
  entrance(out, level);
  tower(out, -11.95, level);
  tower(out, 11.95, level);
  clock(out, level);
  campanile(out, level);
}
export const buildSkyline = outward((out) => distant(out, 0), { grade: -4, maxTriangles: 1000 });
export const buildDistrict = outward((out) => distant(out, 1), { grade: -4 });
export const buildStreet = outward((out) => build(out, 2), { grade: -4 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -4 });
export const buildMaster = buildCloseup;
