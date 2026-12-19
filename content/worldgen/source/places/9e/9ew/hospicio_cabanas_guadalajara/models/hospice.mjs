import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  adobe: { slot: 'wall', graph: 'plaster_lime', roughness: 0.93 },
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.92 },
  clay: { slot: 'roof', graph: 'tile_flat', roughness: 0.92 },
  slate: { slot: 'roof', graph: 'tile_glazed', roughness: 0.84 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.87 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.78 },
};
const [
  chalk,
  sandstone,
  brownStone,
  mortar,
  capStone,
  plasterShade,
  clay,
  roofAccent,
  slate,
  mutedGlass,
  deep,
  wood,
] = [
  'ddd6c0',
  'bda47e',
  'a1876e',
  'aca092',
  'c8bb9f',
  'b8aea0',
  'ae6746',
  'c17a54',
  '626b68',
  '69716e',
  '3c3a33',
  '725741',
].map(rgb);
const { right, forward } = site.axes;
const P = (x, y, z) => [x * right[0] + z * forward[0], y, x * right[1] + z * forward[1]];
const Q = (x, z) => {
  const [e, , s] = P(x, 0, z);
  return [e, s];
};
const facade = (a, b) => wallFace(Q(...a), Q(...b));
const ridge = (out, slot, x, z, profile, n, color) =>
  lathe(
    out,
    slot,
    Q(x, z),
    profile.map(([y, r]) => [y, r, r]),
    n,
    color,
  );
const panel = (out, slot, f, x1, x2, y1, y2, d, c) =>
  quad4(out, slot, f.P(x1, y1, d), f.P(x2, y1, d), f.P(x2, y2, d), f.P(x1, y2, d), c);
const box = (out, slot, f, x1, x2, y1, y2, d1, d2, c) =>
  fbox(out, slot, f, x1, x2, y1, y2, d1, d2, c, { bottom: true });
const outline = (out, slot, points, w, c) => beamPath(out, slot, points, w, w, c);
const sides = (r, inner = false) => {
  const ring = outwardRing(r.map((p) => Q(...p)));
  if (inner) ring.reverse();
  return ring.map((p, i) => wallFace(p, ring[(i + 1) % ring.length]));
};
const window = (out, f, u, y, w, h, lod, door = false) => {
  const slot = door ? 'wood' : 'glass',
    fill = door ? wood : deep;
  if (lod <= 2) {
    if (lod === 2)
      panel(
        out,
        'trim',
        f,
        u - w / 2 - 0.12,
        u + w / 2 + 0.12,
        y - 0.12,
        y + h + 0.12,
        0.039,
        capStone,
      );
    panel(out, slot, f, u - w / 2, u + w / 2, y, y + h, 0.048, fill);
    return;
  }
  opening(out, f, u, y, w, h, {
    head: door ? 'round' : 'flat',
    glassSlot: slot,
    frameSlot: 'trim',
    frame: capStone,
    glass: fill,
    frameWidth: lod === 3 ? 0.126 : 0.075,
    frameDepth: 0.12,
    d: 0.043,
    sill: !door && lod === 3,
    mullions: !door && lod === 3 ? 1 : 0,
    transoms: !door && lod === 3 ? 2 : 0,
  });
};

const [{ local: perimeter }, ...courts] = site.plan;
const roofHeight = 7.13;
const foundation = -5.9;
const portico = facade([9.47, -82.625], [-10.35, -82.685]);

function archSpan(out, f, left, right, ground, top, shade, lod) {
  const width = right - left,
    margin = width * (lod === 1 ? 0.16 : 0.135),
    x0 = left + margin,
    x1 = right - margin,
    center = (x0 + x1) / 2;
  const r = (x1 - x0) / 2;
  const spring = top - r * 0.79 - 0.55;
  const starter = ground - 1.35;
  const depth = 0.54;
  panel(out, 'stone', f, left, x0, starter, spring, 0, shade);
  panel(out, 'stone', f, x1, right, starter, spring, 0, shade);
  panel(out, 'adobe', f, left, x0, spring, top, 0, chalk);
  panel(out, 'adobe', f, x1, right, spring, top, 0, chalk);
  const shape = roundArch(r, [0, 2, 3, 10][lod]);
  for (let i = 1; i < shape.length; i++) {
    const [u, h] = shape[i - 1],
      [v, t] = shape[i];
    const a = f.P(center + u, spring + h * 0.76),
      b = f.P(center + v, spring + t * 0.76);
    quad4(out, 'adobe', a, b, f.P(center + v, top), f.P(center + u, top), chalk);
    if (lod < 2) continue;
    quad4(
      out,
      'trim',
      a,
      b,
      f.P(center + v, spring + t * 0.76 + 0.21, 0.052),
      f.P(center + u, spring + h * 0.76 + 0.21, 0.052),
      capStone,
    );
    if (lod === 3)
      quad4(
        out,
        'stone',
        f.P(center + u, spring + h * 0.76, -depth),
        f.P(center + v, spring + t * 0.76, -depth),
        b,
        a,
        plasterShade,
      );
  }
  if (lod === 3) {
    box(out, 'trim', f, x0 - 0.21, x0 + 0.038, spring - 0.24, spring, -depth, 0.115, capStone);
    box(out, 'trim', f, x1 - 0.038, x1 + 0.21, spring - 0.24, spring, -depth, 0.115, capStone);
    quad4(
      out,
      'stone',
      f.P(x0, starter, -depth),
      f.P(x0, starter),
      f.P(x0, spring),
      f.P(x0, spring, -depth),
      mortar,
    );
    quad4(
      out,
      'stone',
      f.P(x1, starter),
      f.P(x1, starter, -depth),
      f.P(x1, spring, -depth),
      f.P(x1, spring),
      mortar,
    );
  }
}

function courtArcades(out, lod) {
  for (const { local, grade, principal } of courts) {
    for (const f of sides(local, true)) {
      const gradeY = grade;
      if (lod === 0 || (!principal && lod === 1)) {
        panel(out, 'stone', f, 0, f.length, foundation, roofHeight, 0, plasterShade);
        continue;
      }
      const spacing = lod === 1 ? 6.22 : principal ? 4.17 : 3.62;
      const count = Math.max(1, Math.round(f.length / spacing)),
        step = f.length / count;
      panel(out, 'adobe', f, 0, f.length, roofHeight - 0.24, roofHeight + 0.31, 0.07, chalk);
      if (lod >= 2) {
        const back = -Math.min(1.58, step * 0.38);
        panel(out, 'stone', f, 0, f.length, foundation, roofHeight - 0.02, back, plasterShade);
        const fBack = wallFace(
          [f.origin[0] + f.normal[0] * back, f.origin[1] + f.normal[1] * back],
          [
            f.origin[0] + f.along[0] * f.length + f.normal[0] * back,
            f.origin[1] + f.along[1] * f.length + f.normal[1] * back,
          ],
        );
        for (let i = 0; i < count; i++) {
          if (principal || (lod === 3 && i % 2 === 0))
            window(
              out,
              fBack,
              (i + 0.5) * step,
              gradeY + 0.62,
              step * 0.3,
              1.35,
              lod === 3 && principal ? 2 : 1,
              i % 3 === 0,
            );
        }
        if (principal || lod === 3)
          box(
            out,
            'trim',
            f,
            0.025,
            f.length - 0.025,
            roofHeight + 0.29,
            roofHeight + 0.49,
            -0.41,
            0.12,
            capStone,
          );
      }
      for (let i = 0; i < count; i++)
        archSpan(
          out,
          f,
          i * step,
          (i + 1) * step,
          gradeY,
          roofHeight - 0.18,
          i % 2 === 0 ? sandstone : capStone,
          lod,
        );
    }
  }
}

function plainOuter(out, lod) {
  const ring = sides(perimeter);
  for (const f of ring) {
    panel(out, 'stone', f, 0, f.length, foundation, roofHeight, 0, brownStone);
    if (lod === 0) continue;
    const count = Math.floor(f.length / 7.93);
    const isWest = f.normal[0] < -0.95;
    for (let i = 0; i < count; i++) {
      const u = ((i + 0.5) * f.length) / count;
      if (isWest && Math.abs(u - f.length / 2) < 12.35) continue;
      if (lod > 1 || i % 2 === 0) window(out, f, u, 2.03, 0.92, 2.48, lod);
    }
    panel(out, 'trim', f, 0, f.length, 6.48, 6.86, 0.086, capStone);
    if (lod > 1) box(out, 'trim', f, 0.025, f.length - 0.025, 6.85, 7.21, -0.42, 0.19, sandstone);
  }
}

function column(out, x, y0, y1, z, r, lod, slot = 'trim') {
  const segments = [5, 6, 10, 16][lod];
  ridge(
    out,
    slot,
    x,
    z,
    [
      [y0, r * 1.24],
      [y0 + 0.21, r * 1.28],
      [y0 + 0.36, r * 1.06],
      [y0 + 0.48, r],
      [y1 - 0.42, r * 0.88],
      [y1 - 0.29, r * 1.08],
      [y1 - 0.09, r * 1.18],
      [y1, r * 1.16],
    ],
    segments,
    capStone,
  );
}

function front(out, lod) {
  const f = portico,
    w = f.length,
    z = -84.46;
  const P0 = (u, y, d = 0) => f.P(u, y, d);
  if (lod > 0) {
    for (let i = 0; i < 4; i++) {
      const d = (i + 1) * 1.08;
      box(
        out,
        'trim',
        f,
        -0.22 - d * 0.05,
        w + 0.22 + d * 0.05,
        -0.91,
        -0.13 - i * 0.22,
        0.07,
        d,
        capStone,
      );
    }
  }
  const plinth = 6.82;
  box(out, 'trim', f, -0.22, w + 0.22, plinth - 0.32, plinth + 0.36, 0, 3.72, capStone);
  const a = P0(-0.65, 7.16, 3.63),
    b = P0(w + 0.65, 7.16, 3.63),
    c = P0(w / 2, 11.08, 3.63);
  const a2 = P0(-0.65, 7.16, -0.13),
    b2 = P0(w + 0.65, 7.16, -0.13),
    c2 = P0(w / 2, 11.08, -0.13);
  tri(out, 'stone', a, b, c, brownStone);
  tri(out, 'stone', b2, a2, c2, brownStone);
  quad4(out, 'clay', a, c, c2, a2, clay);
  quad4(out, 'clay', c, b, b2, c2, clay);
  if (lod === 0) {
    for (let i = 0; i < 6; i++) {
      const u = ((i + 0.54) * w) / 6;
      panel(out, 'trim', f, u - 0.36, u + 0.36, -0.26, plinth, 3.39, capStone);
    }
    return;
  }
  for (let i = 0; i < 6; i++) {
    const x = 8.87 - i * 3.67;
    column(out, x, -0.35, plinth - 0.17, z - 0.91, 0.43, lod);
  }
  box(out, 'trim', f, -0.27, w + 0.27, 7.08, 7.35, 3.55, 3.95, capStone);
  outline(
    out,
    'trim',
    [a, c, b].map(([x, y, z]) => [x - f.normal[0] * 0.027, y + 0.02, z - f.normal[1] * 0.027]),
    0.29,
    capStone,
  );
  const portals = [w * 0.187, w * 0.5, w * 0.813];
  for (const [i, j] of portals.entries())
    window(out, f, j, 0.09, i === 1 ? 3.28 : 2.13, i === 1 ? 5.38 : 4.17, lod, true);
}

function rail(out, ring, y, lod, pegs, turns = false) {
  const r = outwardRing(ring);
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length],
      f = wallFace(a, b);
    if (lod === 0) {
      panel(out, 'trim', f, 0, f.length, y, y + 0.96, 0, capStone);
      continue;
    }
    if (lod === 1) {
      panel(out, 'trim', f, 0, f.length, y, y + 0.19, 0.214, capStone);
      panel(out, 'trim', f, 0, f.length, y + 0.8, y + 0.98, 0.211, capStone);
    } else {
      box(out, 'trim', f, 0, f.length, y, y + 0.19, -0.18, 0.25, capStone);
      box(out, 'trim', f, 0, f.length, y + 0.8, y + 0.98, -0.17, 0.21, capStone);
    }
    const n = Math.max(1, Math.round(f.length / pegs));
    for (let j = 0; j < n; j++) {
      const u = ((j + 0.5) * f.length) / n;
      if (lod <= 2)
        panel(out, 'trim', f, u - 0.102, u + 0.102, y + 0.18, y + 0.814, 0.09, capStone);
      else box(out, 'trim', f, u - 0.1, u + 0.1, y + 0.16, y + 0.82, -0.11, 0.13, capStone);
    }
    if (turns && lod >= 2 && i % (lod === 3 ? 1 : 2) === 0) {
      const [x, , z] = f.P(0, 0, -0.14),
        top = y + 0.94;
      lathe(
        out,
        'trim',
        [x, z],
        [
          [top, 0.27, 0.27],
          [top + 0.25, 0.32, 0.32],
          [top + 0.49, 0.18, 0.18],
          [top + 1.06, 0.023, 0.023],
        ],
        lod === 3 ? 9 : 5,
        sandstone,
      );
    }
  }
}

function barrel(out, [x0, x1, z0, z1], y, rise, lod) {
  const n = [3, 5, 8, 16][lod];
  const point = (x, i) => {
    const a = (i * Math.PI) / n;
    return P(x, y + Math.sin(a) * rise, (z0 + z1) / 2 + (Math.cos(a) * (z1 - z0)) / 2);
  };
  const west = [],
    east = [];
  for (let i = 0; i <= n; i++) {
    west.push(point(x0, i));
    east.push(point(x1, i));
  }
  for (let i = 0; i < n; i++)
    quad4(out, 'slate', west[i], east[i], east[i + 1], west[i + 1], slate);
  fan(out, 'stone', west.toReversed(), brownStone);
  fan(out, 'stone', east, brownStone);
  if (lod === 3)
    for (const x of [x0 + 0.36, x1 - 0.36]) {
      outline(
        out,
        'trim',
        Array.from({ length: n + 1 }, (_, i) => point(x, i)),
        0.138,
        capStone,
      );
    }
}

function chapel(out, lod) {
  const { chapelPlan, drumCenter } = site;
  const [x, z] = drumCenter,
    hallRoof = 14.54;
  const footprint = chapelPlan.map((p) => Q(...p));
  extrude(withFootprintCaps(out), 'stone', footprint, roofHeight - 0.15, hallRoof, brownStone, {
    topSlot: 'clay',
    topColor: clay,
  });
  barrel(out, [-22.77, 25.01, -29.78, -17.53], hallRoof - 0.015, 3.12, lod);
  const details = sides(chapelPlan);
  if (lod) {
    for (const f of details) {
      const n = Math.max(1, Math.floor(f.length / 4.1));
      for (let i = 0; i < n; i++) {
        const u = (f.length * (i + 0.5)) / n;
        window(out, f, u, 9.48, 1.54, 2.86, lod);
      }
      box(
        out,
        'trim',
        f,
        0.025,
        f.length - 0.025,
        hallRoof - 0.3,
        hallRoof - 0.04,
        -0.5,
        0.31,
        capStone,
      );
    }
  }
  rail(out, footprint, hallRoof, lod, 1.05, true);
  const drumN = [8, 9, 16, 24][lod],
    drumR = 6.68,
    drumBase = 15.71,
    domedFrom = 22.11;
  const drumRing = Array.from({ length: drumN }, (_, i) => {
    const angle = (i * Math.PI * 2) / drumN;
    return [x + drumR * Math.cos(angle), z + drumR * Math.sin(angle)];
  });
  ridge(
    out,
    'trim',
    x,
    z,
    [
      [15.01, 7.14],
      [15.53, 7.08],
      [15.72, 6.64],
    ],
    drumN,
    capStone,
  );
  extrude(
    withFootprintCaps(out),
    'stone',
    drumRing.map((p) => Q(...p)),
    drumBase,
    domedFrom,
    brownStone,
    { top: false },
  );
  for (const f of sides(drumRing)) {
    panel(out, 'glass', f, f.length * 0.125, f.length * 0.875, 16.55, 21.6, 0.062, mutedGlass);
    if (lod === 0) continue;
    if (lod >= 2) {
      const color = capStone;
      for (const u of [f.length * 0.125, f.length * 0.5, f.length * 0.875])
        box(out, 'trim', f, u - 0.058, u + 0.058, 16.55, 21.6, 0.067, 0.181, color);
      for (let i = 0; i < 5; i++) {
        const y = 16.7 + i * 0.94;
        panel(out, 'trim', f, f.length * 0.14, f.length * 0.86, y, y + 0.062, 0.13, mortar);
      }
    }
    const [px, , pz] = f.P(0, 0, 0.29);
    lathe(
      out,
      'trim',
      [px, pz],
      [
        [16.18, 0.24, 0.24],
        [16.42, 0.262, 0.262],
        [16.57, 0.204, 0.204],
        [21.48, 0.154, 0.154],
        [21.74, 0.27, 0.27],
        [21.94, 0.285, 0.285],
      ],
      lod === 3 ? 9 : 6,
      capStone,
    );
  }
  ridge(
    out,
    'trim',
    x,
    z,
    [
      [21.88, 6.74],
      [22.22, 7.13],
      [22.65, 7.14],
      [22.87, 6.88],
    ],
    drumN,
    capStone,
  );
  const y = 22.79;
  ridge(
    out,
    'slate',
    x,
    z,
    lod === 0
      ? [
          [y, 6.83],
          [y + 2.32, 4.52],
          [y + 3.91, 1.04],
        ]
      : [
          [y, 6.83],
          [y + 0.64, 6.54],
          [y + 1.82, 5.65],
          [y + 2.98, 3.7],
          [y + 3.91, 1.04],
        ],
    drumN,
    slate,
  );
  if (lod > 0) {
    const crown = drumRing.map((p) => Q(...p));
    rail(out, crown, 22.88, lod, 1.08, true);
  }
  ridge(
    out,
    'trim',
    x,
    z,
    [
      [26.55, 1.33],
      [26.92, 1.12],
      [28.17, 0.84],
      [28.52, 1.12],
      [28.76, 0.79],
      [29.64, 0.47],
      [30.43, 0.055],
    ],
    lod === 0 ? 5 : drumN,
    capStone,
  );
}

function roofDetails(out, lod) {
  if (lod < 2) return;
  const cap = sides(perimeter);
  for (const f of cap)
    box(
      out,
      'trim',
      f,
      0.06,
      f.length - 0.06,
      roofHeight - 0.1,
      roofHeight + 0.39,
      -0.64,
      0.05,
      capStone,
    );
  for (const { local, principal } of courts) {
    if (principal) continue;
    const points = outwardRing(local.map((p) => Q(...p)));
    for (let i = 0; i < points.length; i++) {
      const f = wallFace(points[i], points[(i + 1) % points.length]);
      panel(
        out,
        'clay',
        f,
        0.07,
        f.length - 0.07,
        roofHeight + 0.12,
        roofHeight + 0.3,
        -0.1,
        roofAccent,
      );
    }
  }
  ridge(
    out,
    'clay',
    0.08,
    47.61,
    [
      [7.18, 5.62],
      [8.22, 5.33],
      [9.09, 3.72],
      [9.51, 0.42],
    ],
    lod === 3 ? 18 : 9,
    roofAccent,
  );
  for (const x of [-7.05, 7.18])
    ridge(
      out,
      'clay',
      x,
      47.69,
      [
        [7.14, 3.23],
        [8.03, 2.96],
        [8.9, 0.23],
      ],
      lod === 3 ? 12 : 8,
      roofAccent,
    );
}

function paving(out, lod) {
  if (lod < 2) return;
  const grid = site.courtyardPaving;
  const rows = grid.length - 1;
  const point = (u, v, offset = 0) => {
    const [x, z, y] = grid[v][u];
    return P(x, y + offset, z);
  };
  for (let v = 0; v < rows; v++)
    for (let u = 0; u < rows; u++) {
      const tint = (u + v) % 3 === 0 ? mortar : (u + v) % 3 === 1 ? capStone : chalk;
      quad4(out, 'stone', point(u, v), point(u, v + 1), point(u + 1, v + 1), point(u + 1, v), tint);
    }
  for (const edge of [1, rows - 1]) {
    const along = Array.from({ length: rows - 1 }, (_, i) => point(i + 1, edge, 0.057));
    const across = Array.from({ length: rows - 1 }, (_, i) => point(edge, i + 1, 0.057));
    outline(out, 'trim', along, 0.19, capStone);
    outline(out, 'trim', across, 0.19, capStone);
  }
}

function build(out, lod) {
  const outer = outwardRing(perimeter.map((p) => Q(...p)));
  const holes = courts.map(({ local }) => outwardRing(local.map((p) => Q(...p))).reverse());
  if (
    !withFootprintCaps(out).addCap(
      'clay',
      'palette:#ffffff',
      outer,
      holes,
      () => roofHeight,
      [0, 1, 0],
      (p) => p,
      clay,
    )
  )
    throw new Error('Hospicio roof triangulation failed');
  plainOuter(out, lod);
  courtArcades(out, lod);
  front(out, lod);
  chapel(out, lod);
  roofDetails(out, lod);
  paving(out, lod);
}

export const buildMaster = outward((out) => build(out, 3), { grade: -4 });
export const buildSkyline = outward((out) => build(out, 0), { grade: -4 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -4, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -4, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -4, maxTriangles: 64000 });
