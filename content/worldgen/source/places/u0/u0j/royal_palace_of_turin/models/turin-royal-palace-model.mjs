import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tower,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.96 },
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.94 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.9 },
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.97 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.68 },
  metal: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.84 },
};
const C = {
  plaster: rgb('ded7ca'),
  trim: rgb('e6dfd1'),
  base: rgb('c1b5a5'),
  brick: rgb('b8957d'),
  brightBrick: rgb('c19780'),
  tile: rgb('a96d55'),
  darkTile: rgb('9c6752'),
  slate: rgb('8b8f8e'),
  darkSlate: rgb('747a7d'),
  peaGlass: rgb('7b8993'),
  smallGlass: rgb('7b817f'),
  recess: rgb('695b4e'),
  gray: rgb('a9a193'),
  court: rgb('a4a096'),
  inlay: rgb('ccc6b7'),
  bronze: rgb('657367'),
  iron: rgb('77786a'),
  gold: rgb('b8a069'),
};
const F = facade(site.frame.origin, site.frame.axis);
const xz = ([x, , z]) => [x, z];
const pos = ([x, z], y) => [x, y, z];
const point = (u, v) => xz(F.P(u, 0, v));
const along = (a, b) => a[0] * b[0] + a[1] * b[1];
const delta = (a, b) => [a[0] - b[0], a[1] - b[1]];
const plan = (p) => [along(delta(p, F.origin), F.along), along(delta(p, F.origin), F.normal)];
const elevation = ([a, b, c], p) => {
  const [u, v] = plan(p);
  return a + b * u + c * v;
};
const walk = site.passage;

function deck(out, slot, rings, h, color) {
  const [outline, ...holes] = rings;
  if (!out.addCap(slot, 'palette:#ffffff', outline, holes, h, [0, 1, 0], (p) => p, color))
    throw Error('Palace footprint could not be capped');
}

function outside(a, b, p) {
  const [x, z] = delta(b, a),
    [u, v] = delta(p, a),
    l = x * x + z * z,
    s = (x * u + z * v) / l;
  return (
    l > 0.0001 && Math.abs(x * v - z * u) < 0.00006 * Math.sqrt(l) && s >= -0.0001 && s <= 1.0001
  );
}

function volume(out, rings, slot, min, max, color) {
  for (const [outline, ...holes] of rings)
    extrude(out, slot, outline, min, max, color, { holes, top: false });
}

function wingShell(out, wing) {
  const front = wing.tallFront;
  const slot = front ? 'plaster' : 'brick',
    wall = front ? C.plaster : C.brick;
  const split = wing.name === 'ceremonial front';
  if (split) {
    volume(out, wing.lower, 'stone', -8.35, walk.crown, C.base);
    volume(out, wing.upper, slot, walk.crown, wing.eave, wall);
  } else {
    volume(out, wing.upper, slot, -8.35, wing.eave, wall);
  }
  for (const { rings, plane } of wing.roofs) {
    const height = (p) => elevation(plane, p);
    deck(out, 'tile', rings, height, front ? C.tile : C.darkTile);
    for (const ring of rings) {
      const perimeter = outwardRing(ring);
      for (const [i, a] of perimeter.entries()) {
        const b = perimeter[(i + 1) % perimeter.length];
        if (
          wing.perimeterSegments.some((p) =>
            p.slice(0, -1).some((c, k) => outside(c, p[k + 1], a) && outside(c, p[k + 1], b)),
          )
        )
          quad4(
            out,
            slot,
            pos(a, wing.eave - 0.085),
            pos(b, wing.eave - 0.085),
            pos(b, height(b)),
            pos(a, height(a)),
            wall,
          );
      }
    }
  }
}

function panel(out, A, left, right, lower, upper, d, slot, color) {
  quad4(
    out,
    slot,
    A.P(left, lower, d),
    A.P(right, lower, d),
    A.P(right, upper, d),
    A.P(left, upper, d),
    color,
  );
}
function stoneBand(out, A, left, right, h, t = 0.22, d = 0.23) {
  fbox(out, 'stone', A, left, right, h - t * 0.5, h + t * 0.5, -0.05, d, C.trim);
}

function capArch(out, level) {
  const [l, r] = [walk.center - walk.width * 0.5, walk.center + walk.width * 0.5];
  const span = walk.width * 0.5,
    n = [5, 8, 12, 14][level];
  const y = (u) =>
    walk.spring + Math.sqrt(Math.max(0, span * span - (u - walk.center) * (u - walk.center)));
  for (let j = 0; j < n; j++) {
    const u = l + (j * (r - l)) / n,
      v = l + ((j + 1) * (r - l)) / n,
      Y = y(u),
      H = y(v);
    const front = -0.69,
      inner = -27.77;
    const triangle = (d) => {
      const a = F.P(u, Y, d),
        b = F.P(v, H, d),
        c = F.P(v, walk.crown, d),
        e = F.P(u, walk.crown, d);
      const face =
        walk.crown - Y < 0.0001 ? [a, b, c] : walk.crown - H < 0.0001 ? [a, b, e] : [a, b, c, e];
      if (d === inner) face.reverse();
      if (face.length === 3) tri(out, 'stone', ...face, C.base);
      else quad4(out, 'stone', ...face, C.base);
    };
    triangle(front);
    triangle(inner);
    if (level >= 2)
      quad4(
        out,
        'paving',
        F.P(v, H, front),
        F.P(u, Y, front),
        F.P(u, Y, inner),
        F.P(v, H, inner),
        C.gray,
      );
  }
  const paving = [
    [l, -28.14],
    [r, -28.14],
    [r, 0],
    [l, 0],
  ].map((p) => point(...p));
  deck(out, 'paving', [paving], () => walk.grade, C.gray);
  if (level >= 1) {
    for (const u of [l, r])
      fbox(out, 'stone', F, u - 0.25, u + 0.25, walk.grade, walk.crown + 0.3, -1.05, -0.54, C.trim);
    stoneBand(out, F, l - 0.5, r + 0.5, walk.crown + 0.32, 0.31, -0.51);
  }
}

const frontFaces = site.frontage
  .slice(0, -1)
  .map((p, i) => {
    const next = site.frontage[i + 1],
      A = wallFace(p, next);
    return { A, u0: plan(p)[0], u1: plan(next)[0] };
  })
  .filter(({ A }) => A.length > 0.8);

function facadeWindow(
  out,
  A,
  u,
  y,
  w,
  h,
  level,
  { head = 'flat', tint = C.peaGlass, pediment = false } = {},
) {
  opening(out, A, u, y, w, h, {
    head,
    glassSlot: 'glass',
    frameSlot: 'stone',
    frame: C.trim,
    glass: tint,
    frameWidth: level === 3 ? 0.092 : 0,
    sill: level >= 2 && head === 'flat',
    frameDepth: 0.18,
    d: 0.025,
    mullions: level >= 2 && head === 'flat' ? 1 : 0,
    transoms: level === 3 ? 1 : 0,
  });
  if (pediment && level >= 2) {
    const lo = u - w * 0.62,
      hi = u + w * 0.62,
      top = y + h + 0.25;
    const a = A.P(lo, top, 0.189),
      b = A.P(hi, top, 0.189),
      c = A.P(u, top + 0.41, 0.191);
    tri(out, 'stone', a, b, c, C.trim);
    stoneBand(out, A, lo - 0.1, hi + 0.1, top - 0.04, 0.125, 0.197);
  }
}

function ceremonialFront(out, level) {
  for (const { A, u0, u1 } of frontFaces) {
    const heights = level === 0 ? [23.82] : [7.44, 17.33, 23.82];
    for (const y of heights)
      stoneBand(out, A, -0.025, A.length + 0.025, y, y > 23 ? 0.32 : 0.25, 0.23);
    if (level >= 1 && u1 - u0 > 2.12) {
      stoneBand(out, A, 0, A.length, 1.64, 0.29, 0.08);
      stoneBand(out, A, 0, A.length, 10.8, 0.18, 0.12);
    }
    if (level >= 1)
      for (const [a, b] of [
        [-10.2, 16.25],
        [76.83, 101.4],
      ]) {
        const l = Math.max(u0, a),
          r = Math.min(u1, b);
        if (r - l > 0.35) stoneBand(out, A, l - u0, r - u0, 29.41, 0.48, 0.34);
      }
  }
  if (level === 0) return;
  const bays = [
    ...Array.from({ length: 5 }, (_, i) => [-7.1 + i * 4.78, true]),
    ...Array.from({ length: 13 }, (_, i) => [18.8 + i * 4.68, false]),
    ...Array.from({ length: 5 }, (_, i) => [79.1 + i * 4.59, true]),
  ];
  for (const [i, [u, tall]] of bays.entries()) {
    const { A } = frontFaces.find((p) => u >= p.u0 && u <= p.u1) ?? frontFaces.at(-1);
    const s = along(delta(point(u, 0), A.origin), A.along);
    const nearGate = Math.abs(u - walk.center) < 3.11;
    if (!nearGate) {
      facadeWindow(out, A, s, 2.4, 1.17, 3.17, level, { tint: C.smallGlass });
    }
    facadeWindow(out, A, s, 8.48, 1.69, 4.46, level, { pediment: i % 2 === 1 });
    facadeWindow(out, A, s, 17.86, 1.63, 4.11, level, { pediment: true });
    if (tall) facadeWindow(out, A, s, 24.93, 1.57, 3.15, level, { pediment: false });
  }
  if (level >= 2) {
    for (const [A, u] of frontFaces
      .filter((e) => e.A.length > 6)
      .map((e) => [e.A, Math.min(e.A.length, 11)])) {
      for (let x = 0.53; x < eaveLength(A); x += u / 5) {
        fbox(out, 'stone', A, x - 0.087, x + 0.087, 7.58, 17.16, -0.019, 0.16, C.trim);
        fbox(out, 'stone', A, x - 0.092, x + 0.092, 17.5, 23.65, -0.02, 0.165, C.trim);
      }
    }
  }
}
function eaveLength(A) {
  return A.length - 0.22;
}

function courtyard(out, level) {
  deck(out, 'paving', [site.courtDeckOutline], () => site.courtGrade, C.court);
  const center = [44.04, -50.22],
    n = [8, 18, 32, 40][level],
    Y = site.courtGrade + 0.016;
  for (const rad of [5.1, 10.6, 15.7]) {
    if ((level === 0 && rad !== 15.7) || (level === 1 && rad === 10.6)) continue;
    const p = (r, i) =>
      F.P(
        center[0] + r * Math.cos((i * 2 * Math.PI) / n),
        Y,
        center[1] + r * Math.sin((i * 2 * Math.PI) / n),
      );
    for (let i = 0; i < n; i++)
      quad4(out, 'paving', p(rad - 0.2, i), p(rad - 0.2, i + 1), p(rad, i + 1), p(rad, i), C.inlay);
  }
  if (level === 0) return;
  for (const A of edges(outwardRing(site.court).reverse())) {
    // Use the brick courtyard elevation behind the pale ceremonial façade.
    if (along(A.normal, F.normal) < -0.9 && plan(A.origin)[1] > -30) {
      const u = along(delta(point(walk.center, -27.95), A.origin), A.along);
      const lo = Math.max(0, u - walk.width * 0.5),
        hi = Math.min(A.length, u + walk.width * 0.5);
      const y = site.courtGrade - 0.05,
        end = 24.42;
      if (lo < hi) {
        if (lo > 0.025) panel(out, A, 0, lo, y, end, 0.013, 'brick', C.brick);
        if (hi + 0.025 < A.length) panel(out, A, hi, A.length, y, end, 0.013, 'brick', C.brick);
        panel(out, A, lo, hi, walk.crown + 0.025, end, 0.013, 'brick', C.brick);
      } else {
        panel(out, A, 0, A.length, y, end, 0.013, 'brick', C.brick);
      }
    }
    if (A.length < 10) continue;
    const n = Math.round(A.length / 4.22),
      step = A.length / n;
    for (const y of [6.05, 13.24, 20.32]) stoneBand(out, A, 0.02, A.length - 0.02, y, 0.18, 0.16);
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) * step,
        p = plan(xz(A.P(u, 0)));
      const entry = p[1] > -30 && Math.abs(p[0] - walk.center) < 3.7;
      if (!entry)
        opening(out, A, u, site.courtGrade + 0.09, step * 0.74, 5.22, {
          head: 'round',
          glassSlot: 'glass',
          frameSlot: 'stone',
          glass: C.recess,
          frame: C.trim,
          frameWidth: level === 3 ? 0.12 : 0,
          frameDepth: 0.17,
          d: 0.035,
          sill: false,
        });
      if (level >= 2) facadeWindow(out, A, u, 7.32, 1.52, 3.62, level, { tint: C.smallGlass });
      if (level >= 2 || i % 2 === 0)
        facadeWindow(out, A, u, 14.54, 1.47, 3.14, level, { tint: C.smallGlass });
      if (level >= 2) {
        const x = i * step + 0.17;
        fbox(out, 'stone', A, x - 0.13, x + 0.13, site.courtGrade, 6.12, -0.08, 0.31, C.gray);
      }
    }
  }
}

const edges = (ring) => ring.map((p, i) => wallFace(p, ring[(i + 1) % ring.length]));

function gardenElevations(out, level) {
  const back = site.outline.slice(12, 17);
  const garden = back.slice(0, -1).map((p, i) => wallFace(p, back[i + 1]));
  for (const A of garden) {
    if (A.length < 4) continue;
    for (const y of level === 1 ? [6.3, 13.93, 20.14] : [1.03, 6.3, 13.93, 20.14])
      stoneBand(out, A, 0, A.length, y, 0.18, 0.19);
    const n = Math.max(1, Math.round(A.length / 4.3)),
      w = A.length / n;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) * w;
      for (const [y, h] of [
        [-2.69, 2.55],
        [2.5, 2.43],
        [8.26, 3.93],
        [15.31, 3.15],
      ])
        facadeWindow(out, A, u, y, Math.min(w * 0.59, 1.75), h, level, { tint: C.smallGlass });
      if (level >= 2 && i % 3 === 0)
        fbox(out, 'stone', A, i * w - 0.115, i * w + 0.115, 0.9, 20.19, -0.06, 0.22, C.base);
    }
  }
  const E = wallFace(site.outline[11], site.outline[12]);
  const R = wallFace(site.outline[9], site.outline[10]);
  for (const A of [E, R]) {
    for (const y of [6.55, 13.9, 20.3]) stoneBand(out, A, 0, A.length, y, 0.2);
    const n = Math.max(1, Math.round(A.length / 4.8));
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) * A.length) / n;
      for (const y of level === 1 ? [7.51, 15.03] : [2.25, 7.51, 15.03])
        facadeWindow(out, A, u, y, 1.53, 3.19, level, { tint: C.smallGlass });
    }
  }
}

function chapelDome(out, level) {
  const center = site.chapelCenter,
    turn = Math.atan2(F.along[1], F.along[0]) + 0.19;
  const ring = tower(out, 'brick', center, 11.81, 6, 20.85, 35.14, C.brightBrick, {
    rotation: turn,
    top: false,
  });
  extrude(out, 'brick', site.chapel, -6.48, 23.0, C.brick, {
    topSlot: 'tile',
    topColor: C.darkTile,
  });
  for (const A of edges(outwardRing(ring))) {
    const span = A.length * 0.5,
      steps = level === 0 ? 3 : level === 1 ? 6 : 10;
    const Y = (t) => 35.09 + 4.33 * Math.sin(Math.PI * t);
    for (let j = 0; j < steps; j++) {
      const a = j / steps,
        b = (j + 1) / steps,
        lo = A.length * a,
        hi = A.length * b,
        y = Y(a),
        h = Y(b);
      if (j === 0) tri(out, 'brick', A.P(lo, 35.09), A.P(hi, 35.09), A.P(hi, h), C.brightBrick);
      else if (j === steps - 1)
        tri(out, 'brick', A.P(lo, 35.09), A.P(hi, 35.09), A.P(lo, y), C.brightBrick);
      else
        quad4(out, 'brick', A.P(lo, 35.09), A.P(hi, 35.09), A.P(hi, h), A.P(lo, y), C.brightBrick);
      quad4(
        out,
        'stone',
        A.P(lo, y, -0.87),
        A.P(lo, y + 0.02, 0.28),
        A.P(hi, h + 0.02, 0.28),
        A.P(hi, h, -0.87),
        C.trim,
      );
    }
    if (level >= 1)
      facadeWindow(out, A, span, 25.49, A.length * 0.49, 11.63, level, {
        head: 'round',
        tint: C.peaGlass,
      });
    if (level >= 2) {
      stoneBand(out, A, 0, A.length, 24.36, 0.42, 0.22);
      for (const u of [1.1, A.length - 1.1]) {
        fbox(out, 'stone', A, u - 0.22, u + 0.22, 24.53, 34.33, -0.04, 0.34, C.trim);
        fbox(out, 'stone', A, u - 0.32, u + 0.32, 34.13, 34.75, -0.03, 0.41, C.trim);
      }
    }
  }
  const tiers =
    level === 0
      ? [
          [34.6, 9.42],
          [40.94, 7.64],
          [47.72, 3.7],
          [51.2, 3.08],
          [54.2, 2.28],
          [57.34, 1.06],
          [58.9, 0.07],
        ]
      : [
          [34.69, 9.47],
          [38.01, 9.2],
          [38.95, 8.92],
          [39.17, 8.72],
          [40.72, 8.24],
          [41.0, 8.37],
          [41.35, 8.03],
          [42.63, 7.39],
          [42.8, 7.53],
          [43.21, 7.16],
          [44.54, 6.58],
          [44.78, 6.67],
          [45.13, 6.21],
          [46.35, 5.36],
          [46.62, 5.5],
          [47.25, 4.55],
          [47.49, 4.53],
          [47.87, 4.27],
        ];
  lathe(
    out,
    'slate',
    center,
    (level === 1 ? tiers.filter((_, i) => i % 3 === 0 || i === tiers.length - 1) : tiers).map(
      ([y, r]) => [y, r, r],
    ),
    level === 0 ? 9 : level === 1 ? 12 : 18,
    C.slate,
    { rotation: turn, capTop: level === 0 },
  );
  if (level > 0) {
    const upper = [
      [47.86, 4.24],
      [48.2, 4.61],
      [48.62, 4.61],
      [48.86, 4.26],
      [49.13, 4.03],
      [49.84, 4.0],
      [50.12, 3.87],
      [50.48, 3.57],
      [50.79, 3.57],
      [51.1, 3.43],
      [52.27, 3.05],
      [52.48, 2.73],
      [52.81, 2.7],
      [53.82, 2.37],
      [54.08, 2.49],
      [54.28, 2.14],
      [55.2, 1.84],
      [55.52, 1.76],
      [56.16, 1.45],
      [56.87, 1.05],
      [57.2, 0.74],
    ];
    const n = level === 1 ? 8 : 14;
    lathe(
      out,
      'stone',
      center,
      (level === 1 ? upper.filter((_, i) => i % 3 === 0 || i === upper.length - 1) : upper).map(
        ([y, r]) => [y, r, r],
      ),
      n,
      C.slate,
      { rotation: turn, capTop: true },
    );
    for (let i = 0; i < 6; i++) {
      const az = turn + (i * Math.PI) / 3,
        x = Math.cos(az),
        z = Math.sin(az);
      const place = (r, y) => [center[0] + x * r, y, center[1] + z * r];
      const prior = [
        [9.7, 36.45],
        [8.96, 38.55],
        [8.12, 41.18],
        [6.98, 43.73],
        [5.2, 46.04],
        [4.25, 47.67],
      ];
      if (level >= 2)
        for (let j = 1; j < prior.length; j++)
          beam(out, 'stone', place(...prior[j - 1]), place(...prior[j]), 0.39, 0.31, C.trim);
      const tangent = [-z, x],
        v = xz(place(3.98, 0)),
        A = facade(v, [z, -x]);
      opening(out, A, 0, 49.12, 1.46, 1.94, {
        head: 'round',
        glassSlot: 'glass',
        frameSlot: 'stone',
        glass: C.darkSlate,
        frame: C.trim,
        frameWidth: level >= 2 ? 0.093 : 0,
        d: 0.047,
        sill: false,
      });
      if (level >= 2) {
        for (const [y, r, w] of [
          [51.13, 3.32, 0.87],
          [53.13, 2.65, 0.7],
          [54.56, 2.13, 0.49],
        ]) {
          const A = facade(
            xz(place(r, 0)),
            tangent.map((n) => -n),
          );
          opening(out, A, 0, y, w, w * 1.22, {
            head: 'round',
            glassSlot: 'glass',
            frameSlot: 'stone',
            glass: C.darkSlate,
            frame: C.trim,
            frameWidth: 0.071,
            d: 0.05,
            sill: false,
          });
        }
      }
    }
    lathe(
      out,
      'metal',
      center,
      [
        [57.14, 0.21, 0.21],
        [57.34, 0.49, 0.49],
        [57.82, 0.62, 0.62],
        [58.24, 0.35, 0.35],
        [58.34, 0.11, 0.11],
      ],
      8,
      C.gold,
    );
    const Y = 59.24;
    beam(out, 'metal', pos(center, 58.21), pos(center, Y + 0.27), 0.125, 0.125, C.gold);
    beam(
      out,
      'metal',
      [center[0] - 0.41, Y - 0.12, center[1]],
      [center[0] + 0.41, Y - 0.12, center[1]],
      0.11,
      0.11,
      C.gold,
    );
  }
}

function statue(out, center, y, sign, level) {
  if (level === 0) return;
  const A = facade(center, F.along);
  const H = (u, v, d = 0) => A.P(u * sign, y + v, d);
  const figure = (p, w, h, d) =>
    lathe(
      out,
      'metal',
      xz(p),
      [
        [p[1] - h, 0, 0],
        [p[1] - h * 0.57, w * 0.86, d * 0.86],
        [p[1], w, d],
        [p[1] + h * 0.61, w * 0.82, d * 0.82],
        [p[1] + h, 0, 0],
      ],
      level === 1 ? 5 : 8,
      C.bronze,
      { capTop: false },
    );
  figure(H(-0.13, 1.19), 1.06, 0.51, 0.36);
  figure(H(0.81, 1.68), 0.47, 0.64, 0.26);
  figure(H(1.24, 2.13), 0.37, 0.31, 0.23);
  for (const [u, v, d, k, w] of [
    [-0.72, 0, 0.2, -0.13, 0.16],
    [-0.66, 0, -0.18, 0.04, 0.15],
    [0.66, 0.51, 0.19, 0.48, 0.15],
    [0.54, 0.03, -0.18, 0.28, 0.14],
  ]) {
    beam(out, 'metal', H(u, 1.12, d), H(u + k, v, d + 0.06), w, w, C.bronze);
  }
  beam(out, 'metal', H(-0.96, 1.37), H(-1.53, 0.69), 0.17, 0.13, C.bronze);
  figure(H(-0.24, 1.38, -0.57), 0.28, 0.51, 0.24);
  figure(H(-0.19, 2.02, -0.58), 0.19, 0.23, 0.19);
  for (const u of [-0.39, -0.05])
    beam(out, 'metal', H(u, 1.08, -0.57), H(u + 0.04, 0, -0.57), 0.14, 0.14, C.bronze);
  beam(out, 'metal', H(-0.05, 1.59, -0.54), H(0.63, 1.75, -0.31), 0.125, 0.125, C.bronze);
}

function ironGate(out, level) {
  const entryH = site.gateFloor;
  for (const [j, { points }] of site.fence.entries()) {
    const last = points.length - 1;
    for (let i = 0; i < points.length; i++) {
      const at = points[i],
        y = at.y,
        origin = at.p,
        A = facade(origin, F.along),
        end = i === (j === 0 ? last : 0);
      const height = end ? 3.74 : i % 3 === 0 ? 2.63 : 2.17,
        w = end ? 1.09 : i % 3 === 0 ? 0.55 : 0.205;
      if (level <= 1 && i % 3 !== 0 && !end) continue;
      fbox(out, 'stone', A, -w, w, y - 0.74, y + height, -w * 0.7, w * 0.7, C.trim);
      if (end || level >= 2)
        fbox(
          out,
          'stone',
          A,
          -w * 1.18,
          w * 1.18,
          y + height - 0.18,
          y + height + 0.13,
          -w * 0.86,
          w * 0.86,
          C.base,
        );
      if (end) statue(out, origin, y + height + 0.13, j ? 1 : -1, level);
    }
    if (level === 0) continue;
    for (let i = 0; i < last; i++) {
      const a = points[i],
        b = points[i + 1];
      const A = wallFace(a.p, b.p);
      for (const d of level === 1 ? [1.87] : [0.43, 1.87])
        beam(out, 'metal', A.P(0.04, a.y + d), A.P(A.length - 0.04, b.y + d), 0.082, 0.092, C.iron);
      const n = level === 1 ? 2 : level === 2 ? 9 : 12;
      for (let j = 1; j <= n; j++) {
        const t = j / (n + 1),
          u = A.length * t,
          y = a.y + (b.y - a.y) * t,
          h = 1.92 + (j % 3 === 0 ? 0.25 : 0);
        fbox(out, 'metal', A, u - 0.027, u + 0.027, y + 0.29, y + h, -0.025, 0.025, C.iron);
        if (level >= 2 && j % 3 === 0)
          tri(
            out,
            'metal',
            A.P(u - 0.08, y + h - 0.12, 0.027),
            A.P(u + 0.08, y + h - 0.12, 0.027),
            A.P(u, y + h + 0.17, 0.027),
            C.gold,
          );
      }
    }
  }
  if (level >= 2) {
    const center = 44.37;
    for (const u of [center - 3.63, center + 3.63]) {
      const y = entryH + 3.84,
        C0 = point(u, 95.5);
      lathe(
        out,
        'metal',
        C0,
        [
          [y, 0.18, 0.18],
          [y + 0.31, 0.21, 0.21],
          [y + 0.49, 0.06, 0.06],
        ],
        8,
        C.gold,
      );
    }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  for (const wing of site.wings) wingShell(mesh, wing);
  capArch(mesh, level);
  ceremonialFront(mesh, level);
  courtyard(mesh, level);
  if (level >= 1) gardenElevations(mesh, level);
  chapelDome(mesh, level);
  ironGate(mesh, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
