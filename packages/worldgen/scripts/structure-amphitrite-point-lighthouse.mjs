/** Squat concrete Amphitrite Point lighthouse, signed native D-shaped plan. */
import './install-deterministic-math.mjs';
import fs from 'node:fs';
import earcut from 'earcut';
import { beam, normalFor, radialRing } from './authored-structure-mesh.mjs';
import { cleanRing, rgb } from './landmark-model-helpers.mjs';
import { quad } from './structure-mesh.mjs';

const plan = JSON.parse(
  fs.readFileSync(
    new URL(
      '../../../content/worldgen/source/places/c0/c0w/amphitrite_point_lighthouse/plan-controls.json',
      import.meta.url,
    ),
  ),
);
const ref = 'palette:#ffffff',
  colors = {
    white: rgb('e9eae7'),
    red: rgb('a8303a'),
    dark: rgb('4a5054'),
    metal: rgb('8d959f'),
    glass: rgb('b2c2c6'),
  };
const surfaces = {
  // Painted concrete: the paint graph takes away only a tenth of the light, bare concrete a third.
  white: { slot: 'wall', graph: 'metal_painted', roughness: 0.96, metallic: 0 },
  red: { slot: 'trim', graph: 'metal_painted', roughness: 0.86, metallic: 0.12 },
  dark: { slot: 'trim', graph: 'metal_painted', roughness: 0.91, metallic: 0.15 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.7, metallic: 0.3 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35, metallic: 0.1 },
};
const footingY = -2.2,
  // Heights over the door sill's ground, from photographs of 2017 and 2019 (see open-review.md).
  lowerTop = 3.3,
  upperTop = 6.2,
  lean = 0.926,
  // The upper storey: center behind the landward wall, width, depth.
  upper = { z: 3.55, width: 6.7, depth: 5.5 },
  lamp = { z: 4.3, radius: 1.35, glassFrom: 7.4, glassTo: 8.45, eaves: 8.65, roofTop: 9.35 };
const rear = plan.backCorners.map((p) => p.slice()),
  backCenter = [0, 1].map((k) => (rear[0][k] + rear[1][k]) / 2),
  width = Math.hypot(rear[1][0] - rear[0][0], rear[1][1] - rear[0][1]),
  u = [(rear[1][0] - rear[0][0]) / width, (rear[1][1] - rear[0][1]) / width],
  n = [-u[1], u[0]];
const p = (x, y, z) => [
  backCenter[0] + u[0] * x + n[0] * z,
  y,
  backCenter[1] + u[1] * x + n[1] * z,
];
function tri(out, slot, ps, target = null) {
  if (target && normalFor(...ps).reduce((s, v, i) => s + v * target[i], 0) < 0)
    ps = [ps[0], ps[2], ps[1]];
  out.addTriangle(
    slot,
    ref,
    ps,
    normalFor(...ps),
    ps.map((p) => [p[0], p[2]]),
    colors[slot],
  );
}
function cap(out, r, y, slot, up = true) {
  const ix = earcut(r.flat());
  for (let i = 0; i < ix.length; i += 3)
    tri(
      out,
      slot,
      ix.slice(i, i + 3).map((j) => [r[j][0], y, r[j][1]]),
      [0, up ? 1 : -1, 0],
    );
}
function shell(out, r0, r1, y0, y1, slot) {
  for (let i = 0; i < r0.length; i++) {
    const j = (i + 1) % r0.length,
      ps = [
        [r0[i][0], y0, r0[i][1]],
        [r0[j][0], y0, r0[j][1]],
        [r1[j][0], y1, r1[j][1]],
        [r1[i][0], y1, r1[i][1]],
      ];
    quad(out, slot, ps, normalFor(...ps), colors[slot]);
  }
}
function rectangle(x, z, w, depth) {
  return [
    [x - w / 2, z - depth / 2],
    [x - w / 2, z + depth / 2],
    [x + w / 2, z + depth / 2],
    [x + w / 2, z - depth / 2],
  ].map((q) => {
    const a = p(q[0], 0, q[1]);
    return [a[0], a[2]];
  });
}
function clockwise(r) {
  return r.reduce(
    (s, p, i) => s + p[0] * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * p[1],
    0,
  ) < 0
    ? r
    : [...r].reverse();
}
function prism(out, r, y0, y1, slot) {
  r = clockwise(r);
  shell(out, r, r, y0, y1, slot);
  cap(out, r, y0, slot, false);
  cap(out, r, y1, slot);
}
function panel(out, ring, depth, slot) {
  const ix = earcut(ring.flat());
  for (let i = 0; i < ix.length; i += 3)
    tri(
      out,
      slot,
      ix.slice(i, i + 3).map((j) => p(ring[j][0], ring[j][1], depth)),
      [-n[0], 0, -n[1]],
    );
}
function backWall(out, d) {
  const y0 = -0.35,
    outline = [
      [-width / 2, y0],
      [width / 2, y0],
      [(width / 2) * lean, lowerTop],
      [(-width / 2) * lean, lowerTop],
    ],
    x = (plan.entrance[0] - backCenter[0]) * u[0] + (plan.entrance[1] - backCenter[1]) * u[1],
    recess = 0.45,
    door = [
      [x - 0.44, 0.28],
      [x + 0.44, 0.28],
      [x + 0.44, 2.2],
      [x - 0.44, 2.2],
    ],
    rings = [outline, door],
    pts = rings.flat(),
    ix = earcut(pts.flat(), [4]);
  for (let i = 0; i < ix.length; i += 3)
    tri(
      out,
      'white',
      ix.slice(i, i + 3).map((j) => p(...pts[j], 0)),
      [-n[0], 0, -n[1]],
    );
  panel(out, door, recess, 'dark');
  for (let i = 0; i < 4; i++) {
    const a = door[i],
      b = door[(i + 1) % 4],
      ps = [p(...a, 0), p(...b, 0), p(...b, recess), p(...a, recess)],
      // Each reveal faces the middle of the doorway.
      into = [x - (a[0] + b[0]) / 2, 1.24 - (a[1] + b[1]) / 2],
      way = [u[0] * into[0], into[1], u[1] * into[0]];
    if (normalFor(...ps).reduce((s, v, k) => s + v * way[k], 0) < 0) ps.reverse();
    quad(out, 'white', ps, normalFor(...ps), colors.white);
  }
  // Conduit beside the door.
  if (d > 1) beam(out, 'metal', p(-1, 0, -0.07), p(-1, 2.5, -0.07), 0.09, 0.09, colors.metal);
}
/** Fittings on the landward wall of the upper storey: vent hood, and close by the lamp bracket. */
function upperFittings(out, d) {
  const z = upper.z - upper.depth / 2,
    x0 = -0.38,
    x1 = 0.32,
    side = [
      [0.02, 5.2],
      [-0.34, 5.12],
      [-0.58, 4.86],
      [-0.64, 4.45],
      [0.02, 4.45],
    ];
  for (let i = 0; i < side.length - 1; i++) {
    const [a, ya] = side[i],
      [b, yb] = side[i + 1],
      ps = [p(x0, ya, z + a), p(x1, ya, z + a), p(x1, yb, z + b), p(x0, yb, z + b)],
      way = i < 3 ? [-n[0], 0.5, -n[1]] : [0, -1, 0];
    if (normalFor(...ps).reduce((s, v, k) => s + v * way[k], 0) < 0) ps.reverse();
    quad(out, i < 3 ? 'metal' : 'dark', ps, normalFor(...ps), colors[i < 3 ? 'metal' : 'dark']);
  }
  const ix = earcut(side.flat());
  for (const [x, s] of [
    [x0, -1],
    [x1, 1],
  ])
    for (let i = 0; i < ix.length; i += 3)
      tri(
        out,
        'metal',
        ix.slice(i, i + 3).map((j) => p(x, side[j][1], z + side[j][0])),
        [u[0] * s, 0, u[1] * s],
      );
  if (d < 3) return;
  for (const [a, b] of [
    [p(-1.4, lowerTop, z - 0.08), p(-1.4, 4.65, z - 0.08)],
    [p(-1.4, 4.65, z - 0.08), p(-1.95, 4.65, z - 0.08)],
    [p(-1.4, 4.3, z - 0.08), p(-1.75, 4.65, z - 0.08)],
  ])
    beam(out, 'metal', a, b, 0.06, 0.06, colors.metal);
}
function entrySteps(out, d) {
  const a = plan.approach,
    b = plan.entrance,
    len = Math.hypot(b[0] - a[0], b[1] - a[1]),
    v = [(b[0] - a[0]) / len, (b[1] - a[1]) / len],
    right = [-v[1], v[0]],
    steps = d === 0 ? 1 : 3;
  const point = (s, y, x = 0) => [
    a[0] + v[0] * s + right[0] * x,
    y,
    a[1] + v[1] * s + right[1] * x,
  ];
  for (let i = 0; i < steps; i++) {
    const s = len - 1.3 + (i / steps) * 1.3,
      t = len - 1.3 + ((i + 1) / steps) * 1.3,
      r = [point(s, 0, -0.7), point(t, 0, -0.7), point(t, 0, 0.7), point(s, 0, 0.7)].map((q) => [
        q[0],
        q[2],
      ]);
    prism(out, cleanRing(r), -0.8, ((i + 1) / steps) * 0.28, 'white');
  }
}
/** Red octagonal lantern: two landward sides are closed, the others have glass over a red foot. */
function lantern(out, d) {
  const center = p(0, 0, lamp.z),
    c = [center[0], center[2]],
    count = 8,
    // A flat side looks landward.
    at = (radius, y) =>
      Array.from({ length: count }, (_, i) => {
        const a = ((i - 0.5) / count) * Math.PI * 2;
        return p(-Math.sin(a) * radius, y, lamp.z - Math.cos(a) * radius);
      }),
    xz = (r) => r.map((q) => [q[0], q[2]]),
    outward = (ps) => {
      const m = [0, 2].map((k) => ps.reduce((s, q) => s + q[k], 0) / ps.length);
      const way = [m[0] - c[0], 0, m[1] - c[1]];
      return normalFor(...ps).reduce((s, v, k) => s + v * way[k], 0) < 0 ? [...ps].reverse() : ps;
    },
    band = (slot, r0, r1, i) => {
      const j = (i + 1) % count,
        ps = outward([r0[i], r0[j], r1[j], r1[i]]);
      quad(out, slot, ps, normalFor(...ps), colors[slot]);
    },
    foot = at(lamp.radius, upperTop - 0.05),
    sill = at(lamp.radius, lamp.glassFrom),
    head = at(lamp.radius, lamp.glassTo),
    wallTop = at(lamp.radius, lamp.eaves),
    eaves = at(lamp.radius + 0.2, lamp.eaves),
    neck = at(0.2, lamp.roofTop);
  for (let i = 0; i < count; i++) {
    const j = (i + 1) % count;
    if (i < 2) band('red', foot, wallTop, i);
    else {
      band('red', foot, sill, i);
      band('glass', sill, head, i);
      band('red', head, wallTop, i);
      if (d > 0) for (const q of [i, j]) beam(out, 'red', sill[q], head[q], 0.13, 0.13, colors.red);
    }
    const ps = [eaves[i], eaves[j], neck[j], neck[i]];
    if (normalFor(...ps)[1] < 0) ps.reverse();
    quad(out, 'red', ps, normalFor(...ps), colors.red);
    if (d > 1) {
      beam(out, 'red', wallTop[i], foot[i], 0.05, 0.05, colors.red);
      beam(out, 'red', eaves[i], eaves[j], 0.07, 0.07, colors.red);
    }
  }
  cap(out, xz(eaves), lamp.eaves, 'red', false);
  // Ventilator with its cap and a short spike.
  const drum = (r0, y0, r1, y1, sides) => {
    const a = xz(radialRing(y0, r0, r0, sides, c)),
      b = xz(radialRing(y1, r1, r1, sides, c));
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides,
        ps = outward([
          [a[i][0], y0, a[i][1]],
          [a[j][0], y0, a[j][1]],
          [b[j][0], y1, b[j][1]],
          [b[i][0], y1, b[i][1]],
        ]);
      quad(out, 'red', ps, normalFor(...ps), colors.red);
    }
    return [a, b];
  };
  const sides = [4, 6, 8, 12][d],
    top = lamp.roofTop;
  drum(0.2, top - 0.05, 0.2, top + 0.36, sides);
  const [low, high] = drum(0.29, top + 0.36, 0.1, top + 0.55, sides);
  cap(out, low, top + 0.36, 'red', false);
  cap(out, high, top + 0.55, 'red');
  beam(out, 'red', [c[0], top + 0.5, c[1]], [c[0], top + 0.78, c[1]], 0.05, 0.05, colors.red);
}
function build(out, _frame, d = 3) {
  const r = clockwise(cleanRing(plan.outline)),
    top = r.map((q) => {
      const x = q[0] - backCenter[0],
        z = q[1] - backCenter[1];
      return [backCenter[0] + x * lean, backCenter[1] + z * lean];
    });
  // Native entrance lies on a collinear subdivided rear edge. Keep one closed door recess.
  for (let i = 0; i < r.length; i++) {
    const j = (i + 1) % r.length,
      a = r[i],
      b = r[j],
      za = (a[0] - backCenter[0]) * n[0] + (a[1] - backCenter[1]) * n[1],
      zb = (b[0] - backCenter[0]) * n[0] + (b[1] - backCenter[1]) * n[1];
    if (Math.abs(za) < 0.08 && Math.abs(zb) < 0.08) continue;
    const ps = [
      [a[0], -0.35, a[1]],
      [b[0], -0.35, b[1]],
      [top[j][0], lowerTop, top[j][1]],
      [top[i][0], lowerTop, top[i][1]],
    ];
    quad(out, 'white', ps, normalFor(...ps), colors.white);
  }
  backWall(out, d);
  cap(out, top, lowerTop, 'white');
  // Below the walls the footing goes straight down to the rock, which falls toward the sea.
  shell(out, r, r, footingY, -0.35, 'white');
  cap(out, r, footingY, 'white', false);
  if (d > 0)
    for (let i = 0; i < top.length; i++) {
      const j = (i + 1) % top.length;
      beam(
        out,
        'white',
        [top[i][0], lowerTop, top[i][1]],
        [top[j][0], lowerTop, top[j][1]],
        0.13,
        0.2,
        colors.white,
      );
    }
  prism(out, rectangle(0, upper.z, upper.width, upper.depth), lowerTop + 0.02, upperTop, 'white');
  if (d > 0) {
    const rim = rectangle(0, upper.z, upper.width + 0.2, upper.depth + 0.2);
    prism(out, rim, upperTop - 0.08, upperTop + 0.05, 'white');
    upperFittings(out, d);
  }
  lantern(out, d);
  entrySteps(out, d);
}
export const amphitriteSkyline = (o, f) => build(o, f, 0);
export const amphitriteDistrict = (o, f) => build(o, f, 1);
export const amphitriteStreet = (o, f) => build(o, f, 2);
export const amphitritePointModel = {
  id: 'amphitrite_point_lighthouse',
  key: 'amphitrite_point_lighthouse',
  recipe: 'structure-amphitrite-point-lighthouse.mjs',
  cell: 'c0/c0w',
  title: 'Amphitrite Point Lighthouse',
  category: 'lighthouse',
  progressLedger: 'qualla-002.PROGRESS.md',
  build,
  surfaces,
  brief:
    'Low broad white concrete lighthouse on its complete D-shaped mapped footprint: lower storey with leaning side walls, flat-roofed upper storey set back from it, short red octagonal lantern with glass towards the sea and a low roof with a ventilator, recessed door in the landward wall with a low step before it. Detached station, helipads, fence, trail and rocky landscape excluded.',
  camera: [26, 15, -30],
  lookAt: [0, 4, -1],
  portableGroundY: -0.18,
  mediumFiContext: { scale: 0.6 },
  qaCameras: [
    { name: 'mapped-landward-door-and-steps', position: [18, 5, -19], lookAt: [2, 3.6, -3] },
    { name: 'red-octagonal-lantern-and-vent-hood', position: [8, 10, -13], lookAt: [1, 6.8, -1.5] },
    { name: 'rounded-seaward-body', position: [-17, 9, 17], lookAt: [-1, 2, 0] },
  ],
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'preview-proposal',
  groundContactBasis:
    'Exact named native building way374651008 retains the signed D-shaped service-body footprint. Original attached access footway374651033 fixes the landward entry and off-body dry approach datum before terrain sampling.',
  runtimeLodOverlay: {
    module: 'packages/worldgen/scripts/structure-amphitrite-point-lighthouse.mjs',
    level: 'skyline',
    export: 'amphitriteSkyline',
    errorMeters: 0.7,
    surfaces,
    authoredLevels: {
      district: { export: 'amphitriteDistrict', errorMeters: 0.3, surfaces },
      street: { export: 'amphitriteStreet', errorMeters: 0.1, surfaces },
    },
  },
  limitations: [
    'The full original named lighthouse way374651008/Q28375578 controls its irregular D-shaped lower plan, anchor and true-east orientation. Original attached footway fixes entrance/approach; neighboring station buildings and helipads are distinct objects. The native15mseamark light-height is a focal elevation above sea level, not a15mstructural height.',
    'Shape and heights follow photographs of 2012 to 2023 on Wikimedia Commons: lower storey 3.3 m, upper storey to 6.2 m, eaves of the lantern 8.65 m, top of the ventilator about 9.9 m over the ground at the door, good to about 0.2 m. The setback of the upper storey and the place of the lantern along the depth are good to about 0.5 m. The seaward side is not in the photographs; it is drawn plain.',
    'Exterior assembly only. Lantern panes are opaque; the lens inside, cameras, signs, the thin instrument masts that some photographs of 2012 to 2016 show, the small door in the upper storey, gutters and the detached station, helipads, fence, Wild Pacific Trail, cliff rock and former wooden lighthouse are left out.',
    'The walls end .35 m below the ground at the foot of the entry steps, and a plain footing under them goes down to 2.2 m, because the map terrain falls toward the sea under the building. A short own-entry stair rises .28 m. Exact rocky foundation and terrain/step contact remain approximate; source terrain is preserved and no whole-rock platform or blanket ground opening is introduced.',
  ],
};
