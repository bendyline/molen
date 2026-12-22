import {
  facade,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import plan from '../salon-plan.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  blocks: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  relief: { slot: 'trim', graph: 'plaster_lime', roughness: 0.95 },
  marble: { slot: 'trim', graph: 'stone_marble', roughness: 0.91 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.95 },
  floor: { slot: 'foundation', graph: 'clay_fired', roughness: 0.95 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.96 },
};
const rubble = rgb('bfae91'),
  sand = rgb('c8b79a'),
  mortar = rgb('d8ccb2'),
  worn = rgb('b7a48a');
const plaster = rgb('d9c7aa'),
  white = rgb('dfd3b9'),
  fadedRed = rgb('a07162'),
  dryRed = rgb('a97b66');
const grayMarble = rgb('9b9d93'),
  roseMarble = rgb('b89a8d'),
  brown = rgb('705945');
const timber = rgb('695449'),
  floor = rgb('987d67'),
  shade = rgb('9e907b');
const [X, Z] = plan.axis;
const [west, east, front] = plan.front;
const ln = (x, z) => [X[0] * x + Z[0] * z, X[1] * x + Z[1] * z];
const P = (x, y, z) => {
  const [u, v] = ln(x, z);
  return [u, y, v];
};
const south = facade(ln(0, front), X);
const mix = (a, b, t) => a + (b - a) * t;
const tint = (c, f) => c.map((v) => v * f);
const rnd = (i, j = 0) => ((((i * 373 + j * 601 + 41) % 1079) + 1079) % 1079) / 1078;
const profiles = [
  { arch: 7, stone: 0, inside: 0, ground: 0 },
  { arch: 14, stone: 1, inside: 1, ground: 1 },
  { arch: 20, stone: 2, inside: 2, ground: 2 },
  { arch: 30, stone: 3, inside: 3, ground: 3 },
];

function face(out, slot, F, a, b, y, Y, d, c) {
  if (b - a > 1e-6 && Y - y > 1e-6)
    quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), c);
}
function cap(out, loop, y, slot, color, up = true) {
  const ids = earcut(loop.flat());
  for (let i = 0; i < ids.length; i += 3) {
    const [a, b, c] = ids.slice(i, i + 3).map((k) => loop[k]);
    const x = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(x) < 1e-6) continue;
    const [p, q] = x > 0 === up ? [c, b] : [b, c];
    tri(out, slot, [a[0], y, a[1]], [p[0], y, p[1]], [q[0], y, q[1]], color);
  }
}
function memorialFloor(out, cfg) {
  const ring = outwardRing(plan.world);
  cap(out, ring, 0.215, 'floor', floor);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.012) continue;
    const F = wallFace(a, b);
    face(out, 'blocks', F, 0, F.length, -0.28, 0.217, -0.005, rubble);
  }
  if (cfg.ground >= 2) {
    for (let i = 0; i < 3; i++) {
      const lo = -4.69,
        hi = 4.69,
        w = 0.041;
      const y = 0.218 + i * 0.0004,
        z = 10.25 - i * 4.4;
      quad4(
        out,
        'blocks',
        P(lo, y, z - w),
        P(lo, y, z + w),
        P(hi, y, z + w),
        P(hi, y, z - w),
        shade,
      );
    }
  }
}

function horse(center, cy, r, overshoot, steps) {
  const a0 = Math.PI + overshoot,
    a1 = -overshoot;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = mix(a0, a1, i / steps);
    return [center + Math.cos(a) * r, cy + Math.sin(a) * r, a];
  });
}
function wallPolygon(out, slot, F, ring, centerDepth, c, frontSide = true) {
  const ids = earcut(ring.flat());
  for (let i = 0; i < ids.length; i += 3) {
    const [a, b, d] = ids.slice(i, i + 3).map((k) => ring[k]);
    const det = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
    if (Math.abs(det) < 1e-6) continue;
    const [p, q] = det > 0 === frontSide ? [b, d] : [d, b];
    tri(
      out,
      slot,
      F.P(a[0], a[1], centerDepth),
      F.P(p[0], p[1], centerDepth),
      F.P(q[0], q[1], centerDepth),
      c,
    );
  }
}
function archBay(out, F, center, cfg, opts) {
  const { radius, cy, left, right, top, depth, base, decor, material } = opts;
  const extra = 0.484;
  const arc = horse(center, cy, radius, extra, cfg.arch);
  const spring = arc[0][1],
    a = arc[0],
    b = arc.at(-1);
  const plane = [
    [left, spring],
    [left, top],
    [right, top],
    [right, spring],
    ...arc
      .slice()
      .reverse()
      .map(([x, y]) => [x, y]),
  ];
  wallPolygon(out, material, F, plane, 0.002, material === 'wall' ? sand : mortar);
  wallPolygon(out, material, F, plane, -depth, shade, false);
  for (let i = 1; i < arc.length; i++) {
    const [u, y, A] = arc[i - 1],
      [v, H, B] = arc[i];
    quad4(
      out,
      'wall',
      F.P(u, y, -depth),
      F.P(v, H, -depth),
      F.P(v, H, 0.003),
      F.P(u, y, 0.003),
      shade,
    );
    if (!decor) continue;
    const R = radius + opts.band;
    const outer = (a, d) => F.P(center + Math.cos(a) * R, cy + Math.sin(a) * R, d);
    const phase = Math.floor(((i - 0.5) * 11) / cfg.arch) % 2;
    const color = tint(phase ? white : fadedRed, 0.93 + rnd(i, Math.round(center)) * 0.14);
    quad4(
      out,
      'relief',
      F.P(u, y, 0.026),
      F.P(v, H, 0.026),
      outer(B, 0.026),
      outer(A, 0.026),
      color,
    );
    if (cfg.stone >= 2 && i % 2 === 0) {
      const big = R + 0.039;
      const edge = (a, d) => F.P(center + Math.cos(a) * big, cy + Math.sin(a) * big, d);
      quad4(out, 'relief', outer(A, 0.047), outer(B, 0.047), edge(B, 0.047), edge(A, 0.047), white);
    }
  }
  if (base !== undefined) {
    face(out, 'wall', F, left, a[0], base, spring, 0.003, rubble);
    face(out, 'wall', F, b[0], right, base, spring, 0.003, rubble);
    const reveal = (x, side) => {
      const a = F.P(x, base, -depth),
        b = F.P(x, base, 0.003),
        c = F.P(x, spring, 0.003),
        d = F.P(x, spring, -depth);
      quad4(out, 'blocks', ...(side > 0 ? [a, b, c, d] : [b, a, d, c]), shade);
    };
    reveal(a[0], -1);
    reveal(b[0], 1);
  }
  return { spring, a: a[0], b: b[0] };
}
function column(out, F, u, base, y, r, c, cfg) {
  const [x, , z] = F.P(u, base, -0.254),
    sides = cfg.inside === 0 ? 6 : cfg.inside === 1 ? 9 : 14;
  const shape = [
    [base + 0.18, r * 1.26, r * 1.26],
    [base + 0.22, r, r],
    [y - 0.38, r * 0.97, r * 0.97],
    [y - 0.24, r * 1.075, r * 1.075],
  ];
  lathe(out, 'marble', [x, z], shape, sides, c, { capBottom: false, capTop: false });
  fbox(
    out,
    'marble',
    F,
    u - r * 1.59,
    u + r * 1.59,
    base,
    base + 0.127,
    -0.254 - r * 1.58,
    -0.254 + r * 1.58,
    white,
  );
  fbox(
    out,
    'relief',
    F,
    u - r * 1.67,
    u + r * 1.67,
    y - 0.267,
    y + 0.027,
    -0.254 - r * 1.66,
    -0.254 + r * 1.66,
    plaster,
  );
  if (cfg.inside >= 2) {
    const layers = [
      [y - 0.405, r * 1.14, r * 1.14],
      [y - 0.332, r * 1.42, r * 1.42],
      [y - 0.294, r * 1.58, r * 1.58],
    ];
    lathe(out, 'relief', [x, z], layers, 12, mortar, { capBottom: false });
  }
}
function blockSeams(out, F, u, v, Y, cfg) {
  if (!cfg.stone) return;
  for (let i = 0; i < cfg.stone * 5; i++) {
    const x = mix(u, v, 0.08 + 0.84 * rnd(i, 4)),
      y = mix(0.27, Y - 0.35, rnd(i, 6)),
      span = 0.22 + 0.66 * rnd(i, 8);
    const left = Math.max(u + 0.005, x - span * 0.5),
      right = Math.min(v - 0.005, x + span * 0.5);
    face(
      out,
      'blocks',
      F,
      left,
      right,
      y,
      y + 0.072 + rnd(i + 1, 2) * 0.177,
      0.021,
      tint(sand, 0.88 + 0.23 * rnd(i, 3)),
    );
  }
}
function facadeWall(out, cfg) {
  const Y = 8.17;
  const centers = [-5.25, -2.625, 0, 2.625, 5.25],
    limit = 6.5625;
  const openings = [-14.3, 14.18];
  const edges = [west, -16.72, -11.75, -limit, limit, 11.73, 16.66, east];
  const strips = [
    [edges[0], edges[1]],
    [edges[2], edges[3]],
    [edges[4], edges[5]],
    [edges[6], edges[7]],
  ];
  for (const [a, b] of strips) {
    face(out, 'wall', south, a, b, 0.21, Y, 0.004, rubble);
    face(out, 'blocks', south, a, b, 0.24, Y, -0.57, worn);
    blockSeams(out, south, a, b, Y, cfg);
  }
  for (let i = 0; i < openings.length; i++) {
    const u = openings[i],
      left = i === 0 ? edges[1] : edges[5],
      right = i === 0 ? edges[2] : edges[6];
    archBay(out, south, u, cfg, {
      radius: 1.08,
      cy: 3.61,
      left,
      right,
      top: 5.82,
      depth: 0.57,
      base: 0.217,
      band: 0.136,
      decor: true,
      material: 'wall',
    });
    face(out, 'wall', south, left, right, 5.82, Y, 0.004, rubble);
    face(out, 'wall', south, left, right, 5.82, Y, -0.57, worn);
    if (cfg.stone >= 1)
      face(out, 'relief', south, left + 0.33, right - 0.33, 5.44, 5.5, 0.022, white);
  }
  for (const u of centers) {
    archBay(out, south, u, cfg, {
      radius: 1.265,
      cy: 3.94,
      left: u - 1.3125,
      right: u + 1.3125,
      top: 5.78,
      depth: 0.58,
      band: 0.202,
      decor: true,
      material: 'relief',
    });
  }
  for (let i = 0; i < 6; i++)
    column(
      out,
      south,
      -limit + i * 2.625,
      0.217,
      3.94 - 1.265 * Math.sin(0.484),
      0.163,
      i % 2 ? roseMarble : grayMarble,
      cfg,
    );
  face(out, 'wall', south, -limit, limit, 5.78, Y, 0.004, rubble);
  face(out, 'wall', south, -limit, limit, 5.78, Y, -0.58, rubble);
  face(out, 'relief', south, -limit - 0.26, limit + 0.26, 5.69, 5.88, 0.032, white);
  face(out, 'relief', south, -limit - 0.207, limit + 0.207, 5.9, 7.51, 0.022, tint(plaster, 0.96));
  if (cfg.stone >= 2) {
    for (const t of [-1, 1]) {
      for (let i = 0; i < 7; i++) {
        const x = t * mix(6.74, 7.31, rnd(i, 8));
        face(out, 'blocks', south, x - 0.14, x + 0.15, 5.46 + i * 0.3, 5.62 + i * 0.3, 0.04, worn);
      }
    }
  }
}
function enclosingWalls(out, cfg) {
  const r = outwardRing(plan.world);
  for (const [i, a] of r.entries()) {
    const b = r[(i + 1) % r.length];
    const F = wallFace(a, b);
    if (F.length < 0.02) continue;
    const [x, z] = F.origin,
      [u, v] = b;
    if (z * Z[1] + x * Z[0] > 13.1 && v * Z[1] + u * Z[0] > 13.1) continue;
    const rear = Math.max(z * Z[1] + x * Z[0], v * Z[1] + u * Z[0]) < 5.5;
    const high = rear ? 8.36 : 8.17;
    face(out, 'wall', F, 0, F.length, 0.19, high, 0, tint(rubble, 0.93 + (i % 5) * 0.047));
    wallPolygon(
      out,
      'wall',
      F,
      [
        [0, 0.19],
        [F.length, 0.19],
        [F.length, high],
        [0, high],
      ],
      -0.4,
      tint(worn, 0.95 + (i % 5) * 0.037),
      false,
    );
    if (cfg.stone >= 2) blockSeams(out, F, 0, F.length, high, cfg);
  }
}
function hippedRoof(out, a, b, c, d, y, Y, shingle) {
  const lower = [P(a, y, c), P(a, y, d), P(b, y, d), P(b, y, c)];
  const advance = Math.min((b - a) * 0.29, (d - c) * 0.4);
  const topL = P(a + advance, Y, (c + d) * 0.5),
    topR = P(b - advance, Y, (c + d) * 0.5);
  tri(out, 'tile', lower[1], topL, lower[0], shingle);
  quad4(out, 'tile', lower[2], topR, topL, lower[1], shingle);
  tri(out, 'tile', lower[3], topR, lower[2], shingle);
  quad4(out, 'tile', lower[0], topL, topR, lower[3], tint(shingle, 0.94));
  const molding = facade(ln(0, d), X);
  face(out, 'relief', molding, a, b, y - 0.19, y + 0.012, 0.011, white);
}
function roof(out, cfg) {
  const base = plan.roofEave;
  hippedRoof(out, -15.98, -10.45, -14.18, 5.38, base, 9.69, rgb('9b7964'));
  hippedRoof(out, -10.43, 10.48, -14.18, 5.38, base, plan.roofHeight, rgb('a47d64'));
  hippedRoof(out, 10.5, 15.9, -14.18, 5.38, base, 9.83, rgb('a58269'));
  cap(
    out,
    [ln(-16.128, -14.295), ln(-16.128, 5.44), ln(16.031, 5.44), ln(16.031, -14.295)],
    8.292,
    'tile',
    rgb('9d846a'),
  );
  // The forward porch is sheltered behind its parapet; the rear hips remain visible.
  const sides = [
    P(west + 0.14, 8.1, 5.4),
    P(west + 0.14, 8.1, front - 0.21),
    P(east - 0.16, 8.1, front - 0.21),
    P(east - 0.16, 8.1, 5.4),
  ];
  quad4(out, 'tile', ...sides, rgb('a48e73'));
  const ring = [...plan.world].slice(0, -1);
  cap(out, ring, 8.07, 'wood', brown, false);
  if (cfg.stone >= 2) {
    const frontSupport = facade(ln(0, front - 0.31), X);
    for (const y of [7.95, 8.08])
      face(out, 'blocks', frontSupport, west + 0.028, east - 0.028, y, y + 0.04, 0.08, sand);
  }
}
function incisedDecor(out, F, y0, centers, cfg) {
  if (cfg.inside < 2) return;
  for (const [i, u] of centers.entries()) {
    const widest = 0.91,
      tallest = 2.07;
    face(
      out,
      'relief',
      F,
      u - widest,
      u + widest,
      y0,
      y0 + tallest,
      0.021,
      tint(plaster, 0.92 + 0.07 * rnd(i)),
    );
    const plain = (a, b, c, d) => face(out, 'relief', F, a, b, c, d, 0.058, white);
    plain(u - widest + 0.06, u - widest + 0.1, y0 + 0.09, y0 + tallest - 0.1);
    plain(u + widest - 0.1, u + widest - 0.06, y0 + 0.09, y0 + tallest - 0.1);
    plain(u - widest + 0.08, u + widest - 0.08, y0 + 0.1, y0 + 0.137);
    plain(u - widest + 0.08, u + widest - 0.08, y0 + tallest - 0.13, y0 + tallest - 0.09);
    plain(u - 0.021, u + 0.021, y0 + 0.37, y0 + tallest - 0.32);
    const count = cfg.inside === 3 ? 6 : 3;
    for (let j = 0; j < count; j++) {
      const y = y0 + 0.41 + ((tallest - 0.8) * j) / count,
        s = 0.56 - 0.073 * j;
      for (const k of [-1, 1]) {
        quad4(
          out,
          'relief',
          F.P(u, y, 0.055),
          F.P(u + k * s, y + 0.27, 0.055),
          F.P(u + k * s, y + 0.32, 0.055),
          F.P(u, y + 0.057, 0.055),
          mortar,
        );
      }
    }
  }
}
function interior(out, cfg) {
  if (!cfg.inside) return;
  const x = [-4.07, 4.06],
    level = 0.217;
  const bays = [-10.3, -6.2, -2.1, 2.0];
  const z = 8.91;
  for (const u of x) {
    const row = facade(ln(u, 0), Z);
    for (const v of bays) {
      archBay(out, row, v, cfg, {
        radius: 1.67,
        cy: 4.57,
        left: v - 2.05,
        right: v + 2.05,
        top: 6.7,
        depth: 0.38,
        band: 0.2,
        decor: true,
        material: 'relief',
      });
    }
    for (let i = 0; i < 5; i++)
      column(
        out,
        row,
        -12.35 + 4.1 * i,
        level,
        4.57 - 1.67 * Math.sin(0.484),
        0.24,
        i % 2 ? roseMarble : grayMarble,
        cfg,
      );
  }
  const rear = facade(ln(0, -13.66), X);
  face(out, 'wall', rear, -15.68, 15.66, 0.22, 7.95, 0, worn);
  incisedDecor(out, rear, 1.05, [-10.7, -7.4, -3.62, 0, 3.65, 7.39, 10.74], cfg);
  if (cfg.inside >= 2) {
    for (const x of [-15.56, 15.48]) {
      const side = facade(
        ln(x, 0.18),
        Z.map((v) => (x < 0 ? -v : v)),
      );
      incisedDecor(out, side, 1.14, [-10.22, -6.5, -2.7, 1.08, 5.02], cfg);
    }
  }
  if (cfg.inside >= 3) {
    const decking = facade(ln(0, z), X);
    for (let i = 0; i < 8; i++) {
      const v = i * 1.02;
      fbox(out, 'wood', decking, -15.87, 15.84, 7.96, 8.04, -v - 0.15, -v - 0.04, timber);
    }
  }
}
function build(out, detail) {
  const d = profiles[detail];
  memorialFloor(out, d);
  enclosingWalls(out, d);
  facadeWall(out, d);
  roof(out, d);
  interior(out, d);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
