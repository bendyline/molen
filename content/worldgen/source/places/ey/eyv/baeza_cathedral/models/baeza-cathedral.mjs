import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.96 },
  cap: { slot: 'roof', graph: 'stone_limestone_raw', roughness: 0.96 },
  dark: { slot: 'trim', graph: 'metal_painted', roughness: 0.92 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.97 },
};
const C = Object.fromEntries(
  Object.entries({
    wall: 'e3ddcb',
    wallEast: 'd0c6a9',
    stoneDark: 'a69b7e',
    trim: 'ede2ca',
    light: 'eee7d5',
    roof: 'bcad92',
    roofShade: 'aaa18b',
    cap: 'b4b19d',
    dark: '292824',
    glass: '2f3c4d',
    wood: '332a22',
    iron: '353633',
    bell: '64563f',
  }).map(([k, c]) => [k, rgb(c)]),
);
const { u, v } = site.axes;
const world = ([x, z]) => [u[0] * x + v[0] * z, u[1] * x + v[1] * z];
const p = (x, y, z) => {
  const [a, b] = world([x, z]);
  return [a, y, b];
};
const ring = (r) => r.slice(0, -1).map(world);
const face = (a, b) => wallFace(world(a), world(b));
const mx = (a, b, t) => (1 - t) * a + t * b;
const flat = (out, slot, F, corners, tint, d) => {
  const q = corners.map(([x, y]) => F.P(x, y, d));
  quad4(out, slot, ...q, tint);
};
const block = (out, F, a, b, y0, y1, d0, d1, color = C.trim) =>
  fbox(out, 'trim', F, a, b, y0, y1, d0, d1, color);
const stone = (out, F, a, b, y0, y1, d0, d1, color = C.wall) =>
  fbox(out, 'wall', F, a, b, y0, y1, d0, d1, color);
const window = (out, F, x, y, w, h, stage, head = 'round', c = C.glass) =>
  opening(out, F, x, y, w, h, {
    head,
    glassSlot: 'dark',
    frameSlot: 'trim',
    glass: c,
    frame: C.trim,
    frameWidth: stage < 2 ? 0.07 : 0.13,
    frameDepth: 0.11,
    sill: stage >= 2,
    mullions: stage >= 2 && w > 1 ? 1 : 0,
  });
function extrudeVolumes(out, polys, y0, y1, color, top = true, topSlot = 'wall', topColor = color) {
  for (const [outer, ...holes] of polys)
    extrude(out, 'wall', ring(outer), y0, y1, color, {
      holes: holes.map(ring),
      top,
      topSlot,
      topColor,
    });
}
function roof(out, roofPlanes, volumes, baseHeight) {
  const wallRings = volumes.flatMap((poly) => poly.map(ring));
  const exterior = (a, b) => {
    const m = a.map((n, i) => (n + b[i]) * 0.5);
    return wallRings.some((r) =>
      r.some((p, i) => {
        const q = r[(i + 1) % r.length],
          dx = q[0] - p[0],
          dz = q[1] - p[1];
        const t = ((m[0] - p[0]) * dx + (m[1] - p[1]) * dz) / (dx * dx + dz * dz);
        return (
          t >= -1e-6 &&
          t <= 1 + 1e-6 &&
          Math.hypot(m[0] - p[0] - t * dx, m[1] - p[1] - t * dz) < 1e-5
        );
      }),
    );
  };
  for (const [outline, ...holes] of roofPlanes) {
    const r = outline.map(([x, , z]) => world([x, z]));
    const [a, b, c] = outline.map(([x, y, z]) => p(x, y, z));
    const edge = (p, q) => p.map((n, i) => n - q[i]);
    const ab = edge(b, a),
      ac = edge(c, a);
    const cross = [
      ab[1] * ac[2] - ab[2] * ac[1],
      ab[2] * ac[0] - ab[0] * ac[2],
      ab[0] * ac[1] - ab[1] * ac[0],
    ];
    // Stable eave sections can start with collinear survey vertices.
    let normal = cross;
    if (Math.abs(normal[1]) < 1e-6) {
      const d = outline
        .map(([x, y, z]) => p(x, y, z))
        .find((q) => Math.abs(ab[2] * (q[0] - a[0]) - ab[0] * (q[2] - a[2])) > 1e-6);
      const ad = edge(d, a);
      normal = [
        ab[1] * ad[2] - ab[2] * ad[1],
        ab[2] * ad[0] - ab[0] * ad[2],
        ab[0] * ad[1] - ab[1] * ad[0],
      ];
    }
    const len = Math.hypot(...normal),
      unit = normal.map((n) => (n * Math.sign(normal[1])) / len);
    const height = ([x, z]) => a[1] - (unit[0] * (x - a[0]) + unit[2] * (z - a[2])) / unit[1];
    if (
      !out.addCap(
        'roof',
        'palette:#ffffff',
        r,
        holes.map((h) => h.map(([x, , z]) => world([x, z]))),
        height,
        unit,
        (q) => q,
        C.roof,
      )
    )
      throw Error('Cathedral hip segment failed');
    const outer = outwardRing(r);
    for (let i = 0; i < outer.length; i++) {
      const g = outer[i],
        h = outer[(i + 1) % outer.length],
        y = height(g),
        yy = height(h);
      if (!exterior(g, h) || Math.hypot(g[0] - h[0], g[1] - h[1]) < 0.004) continue;
      const a = [g[0], baseHeight - 0.002, g[1]],
        b = [h[0], baseHeight - 0.002, h[1]],
        c = [h[0], yy, h[1]],
        d = [g[0], y, g[1]];
      if (y - baseHeight > 0.004 && yy - baseHeight > 0.004) quad4(out, 'wall', a, b, c, d, C.wall);
      else if (y - baseHeight > 0.004) tri(out, 'wall', a, b, d, C.wall);
      else if (yy - baseHeight > 0.004) tri(out, 'wall', a, b, c, C.wall);
    }
  }
}

function profile(out, slot, F, coords, y, d, width, tint) {
  for (let i = 1; i < coords.length; i++) {
    const [x0, y0] = coords[i - 1],
      [x1, y1] = coords[i];
    const l = Math.hypot(x1 - x0, y1 - y0);
    if (l < 0.001) continue;
    const dx = (-(y1 - y0) * width) / l,
      dy = ((x1 - x0) * width) / l;
    flat(
      out,
      slot,
      F,
      [
        [x0 - dx, y + y0 - dy],
        [x1 - dx, y + y1 - dy],
        [x1 + dx, y + y1 + dy],
        [x0 + dx, y + y0 + dy],
      ],
      tint,
      d,
    );
  }
}
const circle = (rad, n, x = 0, y = 0) =>
  Array.from({ length: n + 1 }, (_, i) => [
    x + rad * Math.cos((i * 2 * Math.PI) / n),
    y + rad * Math.sin((i * 2 * Math.PI) / n),
  ]);
function roundel(out, F, u, y, r, stage, rosette = false) {
  const steps = stage < 2 ? 10 : 32;
  const disk = circle(r, steps, u, y).slice(0, -1);
  fan(
    out,
    'dark',
    disk.map(([x, y]) => F.P(x, y, 0.045)),
    C.dark,
  );
  profile(out, 'trim', F, circle(r, steps, u, y), 0, 0.14, 0.15, C.trim);
  if (stage < 2 || !rosette) return;
  for (const [radius, w] of [
    [r + 0.29, 0.08],
    [r * 0.82, 0.055],
    [r * 0.22, 0.07],
  ])
    profile(out, 'trim', F, circle(radius, steps, u, y), 0, 0.175, w, C.light);
  const lobes = 8;
  for (let lobe = 0; lobe < lobes; lobe++) {
    const t = (lobe * 2 * Math.PI) / lobes;
    profile(
      out,
      'trim',
      F,
      circle(0.36, stage === 2 ? 9 : 18, u + Math.cos(t) * r * 0.61, y + Math.sin(t) * r * 0.61),
      0,
      0.182,
      0.066,
      C.trim,
    );
    profile(
      out,
      'trim',
      F,
      [
        [u + Math.cos(t) * r * 0.23, y + Math.sin(t) * r * 0.23],
        [u + Math.cos(t) * r * 0.82, y + Math.sin(t) * r * 0.82],
      ],
      0,
      0.18,
      0.04,
      C.light,
    );
  }
}
// A wall around a true open arch, with solid masonry reveals and no dark face sealing it.
function archBay(out, F, L, y0, y1, half, spring, stage, depth) {
  const u = L / 2;
  stone(out, F, 0, u - half, y0, y1, -depth, 0);
  stone(out, F, u + half, L, y0, y1, -depth, 0);
  const shape = roundArch(half, stage < 2 ? 3 : 12).map(([ux, y]) => [u + ux, y + spring]);
  for (let i = 1; i < shape.length; i++) {
    const [x0, y0] = shape[i - 1],
      [x1, y1a] = shape[i];
    const q = [
      [x0, y0],
      [x1, y1a],
      [x1, y1],
      [x0, y1],
    ];
    flat(out, 'wall', F, q, C.wall, 0);
    const back = q.toReversed().map(([x, y]) => F.P(x, y, -depth));
    quad4(out, 'wall', ...back, C.wall);
    quad4(
      out,
      'trim',
      F.P(x1, y1a, 0),
      F.P(x0, y0, 0),
      F.P(x0, y0, -depth),
      F.P(x1, y1a, -depth),
      C.trim,
    );
  }
  if (stage >= 1)
    profile(
      out,
      'trim',
      F,
      [[u - half, 0], ...shape, [u + half, 0]].map(([x, y], i, a) => [
        x,
        i === 0 || i === a.length - 1 ? y0 : y,
      ]),
      0,
      0.065,
      0.11,
      C.trim,
    );
}

function lower(out, stage) {
  extrudeVolumes(out, site.moon, -3.55, 16.1, C.wall, true, 'roof', C.roof);
  if (stage === 0) {
    extrudeVolumes(out, site.rest, -3.55, 8.3, C.wall, false);
    roof(out, site.courtRoof, site.rest, 8.3);
    return;
  }
  extrudeVolumes(out, site.lowWalls, -3.55, 5.8, C.wall, false);
  extrudeVolumes(out, site.rest, 5.8, 8.3, C.wall, false);
  roof(out, site.courtRoof, site.rest, 8.3);
  const courtyard = outwardRing(site.court.map(world)).reverse();
  for (let side = 0; side < courtyard.length; side++) {
    const F = wallFace(courtyard[side], courtyard[(side + 1) % courtyard.length]);
    const bays = stage < 2 ? (side % 2 ? 4 : 3) : side % 2 ? 7 : 4;
    for (let i = 0; i < bays; i++) {
      const width = F.length / bays;
      const origin = F.P(i * width, 0, 0);
      const P = facade([origin[0], origin[2]], F.along);
      archBay(out, P, width, -0.56, 5.8, width * 0.35, 3.32, stage, 0.29);
    }
  }
  const F = face(site.plan[16], site.plan[17]);
  for (let i = 0; i < (stage === 1 ? 2 : 3); i++)
    window(out, F, F.length * (0.21 + i * 0.29), 3.15, 0.57, 1.6, stage, 'round');
  const south = face(site.plan[13], site.plan[16]);
  const center = south.length * 0.38;
  opening(out, south, center, -1.22, 1.72, 4.0, {
    head: 'pointed',
    rise: 1.35,
    glassSlot: 'wood',
    frameSlot: 'trim',
    glass: C.wood,
    frame: C.trim,
    frameWidth: 0.15,
    frameDepth: 0.21,
    sill: false,
  });
  block(out, south, center - 1.29, center - 1.06, -1.24, 3.75, 0, 0.29);
  block(out, south, center + 1.06, center + 1.29, -1.24, 3.75, 0, 0.29);
}

function plaza(out, stage) {
  const F = face(site.plan[32], site.plan[33]),
    w = F.length,
    m = w * 0.48,
    threshold = 1.65;
  const count = stage === 0 ? 4 : stage === 1 ? 7 : 12;
  for (let step = 0; step < count; step++) {
    const y = mx(-0.31, threshold, (step + 1) / count),
      d = mx(6.15, 0.55, step / count);
    block(out, F, m - 3.54, m + 3.54, y - 0.52, y, 0, d, C.trim);
  }
  if (stage === 0) {
    flat(
      out,
      'wood',
      F,
      [
        [m - 1.42, threshold],
        [m + 1.42, threshold],
        [m + 1.42, 6.18],
        [m - 1.42, 6.18],
      ],
      C.wood,
      0.053,
    );
    block(out, F, m - 2.36, m + 2.36, 8.11, 15.12, 0, 0.29, C.trim);
    return;
  }
  for (const side of [-1, 1]) {
    const x = m + side * 3.72;
    stone(out, F, x - 0.21, x + 0.21, -0.28, 0.8, 4.5, 6.34, C.wallEast);
    const pts = [
      F.P(x - 0.22, 0.66, 6.34),
      F.P(x + 0.22, 0.66, 6.34),
      F.P(x + 0.22, 2.28, 0.62),
      F.P(x - 0.22, 2.28, 0.62),
    ];
    quad4(out, 'trim', ...pts, C.trim);
    if (stage >= 2) block(out, F, x - 0.16, x + 0.16, 0.79, 1.42, 5.7, 6.07, C.trim);
  }
  opening(out, F, m, threshold, 2.84, 4.53, {
    glassSlot: 'wood',
    frameSlot: 'trim',
    glass: C.wood,
    frame: C.light,
    frameWidth: 0.26,
    frameDepth: 0.24,
    sill: false,
  });
  for (const t of [-2.7, -1.84, 1.84, 2.7]) {
    const x = m + t;
    block(out, F, x - 0.24, x + 0.24, threshold - 0.05, threshold + 0.37, 0.05, 0.43);
    block(out, F, x - 0.16, x + 0.16, threshold + 0.3, 6.58, 0.02, 0.33);
    block(out, F, x - 0.27, x + 0.27, 6.55, 6.91, 0.01, 0.45);
  }
  for (const [y, d] of [
    [6.91, 0.44],
    [7.27, 0.53],
    [7.47, 0.6],
    [15.82, 0.42],
    [16.01, 0.47],
  ])
    block(out, F, m - 3.3, m + 3.3, y, y + 0.19, 0, d, C.light);
  block(out, F, m - 2.32, m + 2.32, 8.11, 15.12, 0, 0.29, C.stoneDark);
  block(out, F, m - 1.86, m + 1.86, 8.48, 14.71, 0.27, 0.37, C.trim);
  block(out, F, m - 1.54, m + 1.54, 8.91, 14.15, 0.34, 0.44, C.wall);
  if (stage >= 2) {
    const centerY = 11.45;
    roundel(out, F, m, centerY, 0.99, 1);
    block(out, F, m - 0.43, m + 0.43, centerY - 0.81, centerY + 0.58, 0.44, 0.61, C.light);
    profile(
      out,
      'trim',
      F,
      [
        [m - 1.21, centerY - 1.15],
        [m - 0.59, centerY - 1.55],
        [m, centerY - 1.76],
        [m + 0.62, centerY - 1.56],
        [m + 1.22, centerY - 1.14],
      ],
      0,
      0.58,
      0.12,
      C.light,
    );
    for (const t of [-0.96, -0.55, 0.55, 0.96])
      block(out, F, m + t - 0.06, m + t + 0.06, 9.25, 9.77, 0.42, 0.52, C.trim);
  }
}

function moon(out, stage) {
  const F = face(site.plan[6], site.plan[7]),
    u = F.length * 0.47;
  opening(out, F, u, -2.3, 1.68, 3.72, {
    head: 'round',
    glassSlot: 'wood',
    frameSlot: 'trim',
    glass: C.wood,
    frame: C.trim,
    frameWidth: stage < 2 ? 0.17 : 0.24,
    frameDepth: 0.2,
    sill: false,
  });
  const n = stage < 2 ? 12 : 28,
    low = 2.3;
  const arch = Array.from({ length: n + 1 }, (_, i) => {
    const angle = Math.PI * (1.16 - (1.32 * i) / n);
    return [
      u + 1.1 * Math.cos(angle),
      0.23 + 1.1 * Math.sin(angle) + (stage >= 2 ? (i % 2) * 0.075 : 0),
    ];
  });
  profile(out, 'trim', F, [[u - 1.0, -low], ...arch, [u + 1.0, -low]], 0, 0.245, 0.1, C.light);
  roundel(out, F, u, 8.55, 1.55, stage, true);
  block(out, F, u - 0.56, u + 0.56, 11.35, 13.53, 0.02, 0.19, C.trim);
  block(out, F, u - 0.4, u + 0.4, 11.5, 13.36, 0.18, 0.24, C.stoneDark);
  if (stage >= 2)
    profile(
      out,
      'trim',
      F,
      [
        [u - 0.24, 11.9],
        [u + 0.25, 13.04],
        [u - 0.22, 12.9],
        [u + 0.28, 12.19],
      ],
      0,
      0.25,
      0.045,
      C.light,
    );
}

function tower(out, stage) {
  extrudeVolumes(out, site.tower, -3.55, 23.3, C.wall);
  const center = world([-28.8, -13.72]);
  const radius = 4.47,
    angle = Math.atan2(u[1], u[0]) + Math.PI / 8;
  function band(y, r, h) {
    lathe(
      out,
      'trim',
      center,
      [
        [y, r, r],
        [y + 0.1, r + 0.17, r + 0.17],
        [y + h, r + 0.17, r + 0.17],
      ],
      8,
      C.light,
      { rotation: angle, capTop: false },
    );
  }
  lathe(
    out,
    'wall',
    center,
    [
      [22.9, 5.34, 5.34],
      [23.6, 4.34, 4.34],
      [28.6, 4.34, 4.34],
    ],
    8,
    C.wall,
    { rotation: angle },
  );
  band(23.15, 5.25, 0.28);
  band(27.85, 4.34, 0.34);
  band(28.36, 4.45, 0.28);
  const bellPlan = outwardRing(
    circle(radius, 8)
      .slice(0, -1)
      .map(([x, z]) => {
        const a = Math.cos(angle),
          b = Math.sin(angle);
        return [center[0] + a * x - b * z, center[1] + b * x + a * z];
      }),
  );
  if (stage === 0) {
    lathe(
      out,
      'wall',
      center,
      [
        [28.61, radius, radius],
        [34.72, radius, radius],
      ],
      8,
      C.wall,
      { rotation: angle },
    );
  }
  for (let i = 0; i < bellPlan.length; i++) {
    const F = wallFace(bellPlan[i], bellPlan[(i + 1) % bellPlan.length]);
    if (stage === 0) {
      const x = F.length * 0.5;
      flat(
        out,
        'dark',
        F,
        [
          [x - 1, 28.77],
          [x + 1, 28.77],
          [x + 1, 32.8],
          [x - 1, 32.8],
        ],
        C.dark,
        0.053,
      );
    } else {
      archBay(out, F, F.length, 28.61, 34.72, 1.06, 31.3, stage, 0.5);
    }
    if (stage >= 2) {
      const [x, , z] = F.P(F.length / 2, 0, -0.75);
      lathe(
        out,
        'dark',
        [x, z],
        [
          [29.12, 0.66, 0.66],
          [29.23, 0.66, 0.66],
          [29.42, 0.54, 0.54],
          [30.52, 0.34, 0.34],
          [30.69, 0.15, 0.15],
        ],
        stage === 3 ? 12 : 8,
        C.bell,
      );
    }
  }
  band(34.52, 4.57, 0.43);
  lathe(
    out,
    'wall',
    center,
    [
      [35, 4.08, 4.08],
      [37.82, 4.08, 4.08],
    ],
    8,
    C.wall,
    { rotation: angle },
  );
  if (stage >= 1) {
    const rings = outwardRing(
      bellPlan.map((q) => q.map((n, i) => mx(center[i], n, 4.09 / radius))),
    );
    for (let i = 0; i < rings.length; i++) {
      const f = wallFace(rings[i], rings[(i + 1) % rings.length]);
      roundel(out, f, f.length * 0.5, 36.35, 0.43, 1);
    }
  }
  band(37.68, 4.08, 0.35);
  const dome =
    stage === 0
      ? [
          [38, 3.95, 3.95],
          [39.55, 3.44, 3.44],
          [41.02, 0.48, 0.48],
        ]
      : [
          [38, 3.95, 3.95],
          [38.8, 3.8, 3.8],
          [39.7, 3.39, 3.39],
          [40.43, 2.51, 2.51],
          [40.9, 1.31, 1.31],
          [41.06, 0.43, 0.43],
        ];
  lathe(out, 'cap', center, dome, 8, C.cap, { rotation: angle });
  const F = facade(center, u);
  fbox(out, 'dark', F, -0.07, 0.07, 41.03, 43.56, -0.06, 0.06, C.iron);
  fbox(out, 'dark', F, -0.51, 0.51, 42.68, 42.82, -0.054, 0.054, C.iron);
  if (stage >= 1) {
    const shaft = face(site.plan[3], site.plan[4]);
    window(out, shaft, shaft.length * 0.46, 13.9, 1.18, 3.28, stage, 'round', C.dark);
    window(out, shaft, shaft.length * 0.46, 19.2, 0.82, 1.62, stage, 'round', C.dark);
  }
}

function naveDetails(out, stage) {
  if (stage === 0) return;
  const ancient = face(site.plan[33], site.plan[34]),
    mid = ancient.length * 0.42;
  const profileArc = pointedArch(3.45, 3.6, stage < 2 ? 3 : 9).map(([a, b]) => [mid + a, 6.21 + b]);
  profile(
    out,
    'trim',
    ancient,
    [[mid - 3.45, -0.82], ...profileArc, [mid + 3.45, -0.82]],
    0,
    0.125,
    0.105,
    C.stoneDark,
  );
  if (stage >= 2) {
    block(out, ancient, mid - 0.44, mid + 0.44, 7.56, 9.22, 0.02, 0.19, C.trim);
    block(out, ancient, mid - 0.23, mid + 0.23, 7.67, 9.01, 0.17, 0.24, C.stoneDark);
  }
  for (const i of [0, 34, 33, 31, 30, 28, 26, 25]) {
    const F = face(site.plan[i], site.plan[(i + 1) % site.plan.length]);
    if (F.length < 2.6) continue;
    block(out, F, 0, F.length, 18.25, 18.47, 0, 0.35, C.trim);
    block(out, F, 0, F.length, 18.53, 18.76, 0, 0.44, C.light);
    for (const u of [0.12, 0.87].map((t) => t * F.length)) {
      block(out, F, u - 0.27, u + 0.27, -2.8, 18.23, 0, 0.28, C.trim);
      if (stage >= 2) block(out, F, u - 0.35, u + 0.35, 17.8, 18.24, 0.02, 0.41, C.light);
    }
    if (F.length < 5) continue;
    const n = F.length > 10 ? 3 : 1;
    for (let j = 0; j < n; j++) {
      const u = (F.length * (j + 1)) / (n + 1),
        y = 12.35;
      window(out, F, u, y, 1.06, 3.02, stage);
      if (stage >= 2 && i >= 30) {
        window(out, F, u - 0.92, y, 0.51, 2.16, 1);
        window(out, F, u + 0.92, y, 0.51, 2.16, 1);
        profile(
          out,
          'trim',
          F,
          [
            [u - 1.43, y + 2.47],
            [u, y + 3.64],
            [u + 1.43, y + 2.47],
          ],
          0,
          0.17,
          0.085,
          C.trim,
        );
      }
    }
  }
}
function build(target, stage) {
  const out = {
    ...target,
    addCap(slot, ref, outer, holes, height, normal, uv, tint) {
      const cap = new MeshBufferBuilder();
      if (!cap.addCap(slot, ref, outer, holes, height, normal, uv, tint)) return false;
      const { positions, indices } = cap.finalize();
      const point = (index) => Array.from(positions.subarray(index * 3, index * 3 + 3));
      for (let i = 0; i < indices.length; i += 3) {
        target.addTriangle(
          slot,
          ref,
          [point(indices[i]), point(indices[i + 1]), point(indices[i + 2])],
          normal,
          [
            [0, 0],
            [0, 1],
            [1, 1],
          ],
          tint,
        );
      }
      return true;
    },
  };
  extrudeVolumes(out, site.main, -3.55, 19, C.wall, false);
  roof(out, site.roof, site.main, 19);
  lower(out, stage);
  plaza(out, stage);
  moon(out, stage);
  tower(out, stage);
  naveDetails(out, stage);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
