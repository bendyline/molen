/** Reviewed MetLife browser levels. Original per-cell master remains unchanged. */

import { readFileSync } from 'node:fs';
import { structureSourcePath } from './structure-source-paths.mjs';

const mapped = JSON.parse(readFileSync(structureSourcePath('metlife_building', 'map-frame.json')));

import { ShapeUtils, Vector2 } from 'three';
import { loft, normalFor, radialRing } from './authored-structure-mesh.mjs';
import {
  clockwise,
  face,
  mappedCap,
  mappedSolid,
  grid as originalGrid,
  partPlan,
  partsEvidence,
  tri,
} from './signature-tower-expansion-models.mjs';
import { box, tube } from './structure-mesh.mjs';

const concrete = [0.69, 0.675, 0.625],
  glass = [0.105, 0.19, 0.235],
  bronze = [0.19, 0.155, 0.105],
  pale = [0.79, 0.755, 0.67],
  paving = [0.47, 0.47, 0.44],
  /**
   * The 45th Street pavement is zero. Depew Place lies up to 1.5 m lower, and beside Grand Central
   * the graded roads cut the ground down by up to 3.1 m: the block stands on a plinth.
   */
  footing = -3.5,
  /** The eight main corners of the plan: the far level has no triangles to spare for the small steps. */
  farPlinth = [
    [-40.1, -45.4],
    [-40.1, -39.5],
    [-56.7, -39.5],
    [-56.7, 39.4],
    [-40.1, 39.4],
    [-40.1, 45.4],
    [56.6, 45.2],
    [56.6, -45.4],
  ];

function clean(p) {
  for (let k = 0; k < 4; k++)
    p = p.filter((b, i) => {
      const a = p[(i + p.length - 1) % p.length],
        c = p[(i + 1) % p.length],
        l = Math.hypot(c[0] - a[0], c[1] - a[1]);
      return (
        l < 0.05 ||
        Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / l > 0.08
      );
    });
  return clockwise(p);
}
function edges(plan) {
  return plan
    .map((a, i) => {
      const b = plan[(i + 1) % plan.length],
        length = Math.hypot(b[0] - a[0], b[1] - a[1]),
        u = [(b[0] - a[0]) / length, 0, (b[1] - a[1]) / length],
        n = [-u[2], 0, u[0]];
      return {
        a,
        b,
        length,
        n,
        at: (x, y, d = 0) => [a[0] + u[0] * x + n[0] * d, y, a[1] + u[2] * x + n[2] * d],
      };
    })
    .filter((e) => e.length > 0.04);
}
/** The outline moved outward by d, with mitred corners. */
function grow(plan, d) {
  const e = edges(plan);
  return plan.map((p, i) => {
    const m = e[(i + e.length - 1) % e.length].n,
      n = e[i].n,
      k = d / (1 + m[0] * n[0] + m[2] * n[2]);
    return [p[0] + (m[0] + n[0]) * k, p[1] + (m[2] + n[2]) * k];
  });
}
function pane(out, at, x0, x1, y0, y1, slot, color, depth = 0) {
  if (x1 - x0 < 0.01 || y1 - y0 < 0.01) return;
  face(
    out,
    slot,
    [at(x0, y0, depth), at(x1, y0, depth), at(x1, y1, depth), at(x0, y1, depth)],
    color,
  );
}
function relief(out, at, x0, x1, y0, y1, depth, color = concrete, slot = 'concrete') {
  const p = [at(x0, y0, depth), at(x1, y0, depth), at(x1, y1, depth), at(x0, y1, depth)],
    q = [at(x0, y0, -0.25), at(x1, y0, -0.25), at(x1, y1, -0.25), at(x0, y1, -0.25)];
  face(out, slot, p, color);
  if (out.detail.far || out.detail.stripReturns) return;
  for (let i = 0; i < 4; i++) {
    // The terrace cap already closes the spandrel and pier tops at the 30 m setback.
    if (out.terraceCap && i === 2 && y1 === 30) continue;
    if (out.detail.stripReturns && (y1 - y0 > x1 - x0 ? i % 2 === 0 : i % 2 === 1)) continue;
    face(out, slot, [p[i], q[i], q[(i + 1) % 4], p[(i + 1) % 4]], color);
  }
}

/** Continuous glazing behind merged spandrels and piers avoids repeated cell shells. */
function precast(out, plan, lo, hi, floors, base = false) {
  const cfg = out.detail;
  for (const { length, at } of edges(plan)) {
    const count = Math.max(1, Math.round(length / 1.8288)),
      pitch = length / count,
      dy = (hi - lo) / floors;
    // Preserve the pale spandrels and pier coverage when rows and fins are omitted.
    const cover = (base ? 1.38 : 1.59) / dy;
    const concreteShare = 1 - (1 - cover) * (1 - 0.47 / pitch);
    const drawn =
      1 -
      (1 - cover / Math.min(floors, cfg.rowStep)) *
        (1 - (cfg.pierStep ? 0.47 / pitch / cfg.pierStep : 0));
    const missing = cfg.far ? Math.max(0, (concreteShare - drawn) / (1 - drawn)) : 0;
    const backing = cfg.far ? glass.map((v, i) => v + (concrete[i] - v) * missing) : glass;
    pane(out, at, 0, length, lo, hi, 'glass', backing, cfg.far ? -0.02 : -0.245);
    const rows = cfg.rowStep;
    for (let row = 0; row < floors; row += rows) {
      const y0 = lo + row * dy,
        y1 = lo + Math.min(row + rows, floors) * dy;
      if (cfg.far) {
        pane(out, at, 0, length, y0, y0 + (base ? 0.96 : 1.17), 'concrete', concrete);
        pane(out, at, 0, length, y1 - 0.42, y1, 'concrete', concrete);
      } else {
        relief(out, at, 0, length, y0, y0 + (base ? 0.96 : 1.17), 0);
        relief(out, at, 0, length, y1 - 0.42, y1, 0);
      }
    }
    if (cfg.pierStep)
      for (let col = 0; col <= count; col += cfg.pierStep) {
        const x = col * pitch;
        relief(out, at, Math.max(0, x - 0.235), Math.min(length, x + 0.235), lo, hi, 0);
        if (cfg.fins && col < count) {
          const fx = x + 0.078,
            low = [at(fx, lo, 0), at(fx + 0.135, lo, 0.33), at(fx + 0.235, lo, 0)],
            high = low.map(([x, _y, z]) => [x, hi, z]);
          for (let i = 0; i < 3; i++)
            face(out, 'concrete', [low[i], low[(i + 1) % 3], high[(i + 1) % 3], high[i]], concrete);
          tri(out, 'concrete', high.toReversed(), concrete);
          tri(out, 'concrete', low, concrete);
        }
      }
  }
}
function grid(out, p, c, dx, dy, frame, ...rest) {
  const cfg = out.detail;
  originalGrid(out, p, c, dx * cfg.gridScale, dy * cfg.gridScale, cfg.frames ? frame : 0, ...rest);
}

function recess(out, plan, lo, hi) {
  const center = plan.reduce(
      (s, p) => [s[0] + p[0] / plan.length, s[1] + p[1] / plan.length],
      [0, 0],
    ),
    inner = plan.map(([x, z]) => [
      center[0] + (x - center[0]) * 0.91,
      center[1] + (z - center[1]) * 0.96,
    ]);
  mappedCap(out, 'concrete', plan, lo, concrete, [inner]);
  mappedCap(out, 'concrete', plan, hi, concrete, [inner], true);
  for (const { length, at } of edges(inner))
    grid(
      out,
      [at(0, lo), at(length, lo), at(length, hi), at(0, hi)],
      [0.09, 0.13, 0.14],
      2.1,
      6,
      0.06,
      bronze,
    );
  for (const { length, at } of edges(plan)) {
    const n = Math.max(1, Math.round(length / (4.8768 * out.detail.columnStep)));
    for (let i = 0; !out.detail.skyline && i <= n; i++) {
      const u = Math.max(0, (i * length) / n - 0.3),
        v = Math.min(length, (i * length) / n + 0.3);
      relief(out, at, u, v, lo, hi, 0.025, concrete);
      // The back of the column: at the corners one looks through the open floor.
      const back = [at(v, lo, -0.25), at(u, lo, -0.25), at(u, hi, -0.25), at(v, hi, -0.25)];
      face(out, 'concrete', back, concrete);
    }
    pane(out, at, 0, length, lo, lo + 0.18, 'concrete', concrete, 0.03);
  }
}

/** Original polygonal letter outlines; no copied font or per-model texture. */
function extrudedLetter(out, outline, holes, at, x, y, scale) {
  const orient = (ring, reverse = false) => {
    const area = ring.reduce((sum, p, i) => {
      const q = ring[(i + 1) % ring.length];
      return sum + p[0] * q[1] - q[0] * p[1];
    }, 0);
    return area < 0 !== reverse ? ring.toReversed() : ring;
  };
  outline = orient(outline);
  holes = holes.map((r) => orient(r, true));
  const all = [outline, ...holes],
    flat = all.flat(),
    points = flat.map((p) => at(x + p[0] * scale, y + p[1] * scale, 0.65));
  for (const ix of ShapeUtils.triangulateShape(
    outline.map((p) => new Vector2(...p)),
    holes.map((h) => h.map((p) => new Vector2(...p))),
  )) {
    let p = ix.map((i) => points[i]);
    const normal = normalFor(...p),
      target = normalFor(at(0, 0), at(1, 0), at(0, 1));
    if (normal.reduce((s, v, i) => s + v * target[i], 0) < 0) p = p.toReversed();
    tri(out, 'metal', p, [0.94, 0.95, 0.93]);
  }
  if (!out.detail.flatSign)
    for (const ring of all)
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i],
          b = ring[(i + 1) % ring.length];
        face(
          out,
          'metal',
          [
            at(x + a[0] * scale, y + a[1] * scale, 0.65),
            at(x + a[0] * scale, y + a[1] * scale, 0.25),
            at(x + b[0] * scale, y + b[1] * scale, 0.25),
            at(x + b[0] * scale, y + b[1] * scale, 0.65),
          ],
          [0.83, 0.85, 0.82],
        );
      }
}
function sign(out, at) {
  const rect = (x0, y0, x1, y1) => [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ],
    glyph = (p, x, w, holes = []) => {
      extrudedLetter(out, p, holes, at, x, 237, 5.5);
      return x + w * 5.5 + 0.48;
    },
    e = [
      [0.72, 0.1],
      [0.63, 0.22],
      [0.56, 0.15],
      [0.36, 0.14],
      [0.22, 0.2],
      [0.16, 0.31],
      [0.74, 0.31],
      [0.74, 0.46],
      [0.69, 0.6],
      [0.58, 0.69],
      [0.41, 0.72],
      [0.22, 0.68],
      [0.09, 0.56],
      [0.035, 0.39],
      [0.065, 0.2],
      [0.2, 0.05],
      [0.39, 0],
      [0.59, 0.025],
    ],
    counter = [
      [0.2, 0.45],
      [0.56, 0.45],
      [0.54, 0.53],
      [0.46, 0.58],
      [0.33, 0.58],
      [0.24, 0.53],
    ];
  let x = -13.5675;
  x = glyph(
    [
      [0, 0],
      [0, 1],
      [0.19, 1],
      [0.47, 0.38],
      [0.74, 1],
      [0.93, 1],
      [0.93, 0],
      [0.75, 0],
      [0.75, 0.66],
      [0.52, 0.14],
      [0.4, 0.14],
      [0.18, 0.66],
      [0.18, 0],
    ],
    x,
    0.93,
  );
  x = glyph(e, x, 0.74, [counter]);
  x = glyph(
    [
      [0.16, 0.7],
      [0.16, 0.95],
      [0.32, 0.95],
      [0.32, 0.7],
      [0.56, 0.7],
      [0.56, 0.55],
      [0.32, 0.55],
      [0.32, 0.19],
      [0.37, 0.14],
      [0.55, 0.14],
      [0.55, 0],
      [0.29, 0],
      [0.16, 0.1],
      [0.16, 0.55],
      [0, 0.55],
      [0, 0.7],
    ],
    x,
    0.56,
  );
  x = glyph(
    [
      [0, 0],
      [0, 1],
      [0.18, 1],
      [0.18, 0.17],
      [0.7, 0.17],
      [0.7, 0],
    ],
    x,
    0.7,
  );
  extrudedLetter(out, rect(0, 0.79, 0.17, 0.98), [], at, x, 237, 5.5);
  x = glyph(rect(0, 0, 0.17, 0.7), x, 0.17);
  x = glyph(
    [
      [0.15, 0],
      [0.15, 0.55],
      [0, 0.55],
      [0, 0.7],
      [0.15, 0.7],
      [0.15, 0.83],
      [0.23, 0.97],
      [0.35, 1.02],
      [0.57, 1.02],
      [0.57, 0.86],
      [0.37, 0.86],
      [0.32, 0.8],
      [0.32, 0.7],
      [0.53, 0.7],
      [0.53, 0.55],
      [0.32, 0.55],
      [0.32, 0],
    ],
    x,
    0.57,
  );
  glyph(e, x, 0.74, [counter]);
}

function crown(out, plan) {
  const inner = plan.map(([x, z]) => [-11 + (x + 11) * 0.985, z * 0.985]);
  for (const { length, at } of edges(inner)) {
    pane(out, at, 0, length, 232, 245.6, 'metal', [0.16, 0.175, 0.175]);
    if (Number.isFinite(out.detail.louvrePitch))
      for (let y = 232.4; y < 245.4; y += out.detail.louvrePitch)
        pane(out, at, 0, length, y, y + 0.065, 'metal', [0.34, 0.35, 0.33], 0.05);
  }
  for (const { length, at } of edges(plan)) {
    const n = Math.max(1, Math.round(length / (1.8288 * out.detail.crownStep)));
    for (let i = 0; i <= n; i++)
      relief(
        out,
        at,
        Math.max(0, (i * length) / n - 0.13),
        Math.min(length, (i * length) / n + 0.13),
        232,
        245.3,
        0.33,
        concrete,
      );
    relief(out, at, 0, length, 245.3, 246.3, 0.42, [0.34, 0.35, 0.33], 'metal');
  }
  mappedCap(out, 'concrete', plan, 246.3, [0.33, 0.35, 0.34]);
  // Current wordmarks face north and south, centered on the wide flat walls.
  for (const side of [-1, 1])
    sign(out, (x, y, d = 0) => [side > 0 ? 9.95 + d : -32.35 - d, y, -side * x]);
}

function revolvingDoor(out, x, z) {
  if (out.detail.skyline) return;
  for (const y of [0.06, 3.45])
    loft(
      out,
      'metal',
      [
        radialRing(y, 1.1, 1.1, out.detail.doorSides, [x, z]),
        radialRing(y + 0.12, 1.1, 1.1, out.detail.doorSides, [x, z]),
      ],
      bronze,
    );
  for (let i = 0; i < out.detail.doorSides; i++) {
    const a = (i / out.detail.doorSides) * Math.PI * 2,
      b = ((i + 1) / out.detail.doorSides) * Math.PI * 2;
    if (Math.abs(Math.cos((a + b) / 2)) > 0.78) continue;
    face(
      out,
      'clear_glass',
      [
        [x + Math.cos(a) * 1.08, 0.18, z + Math.sin(a) * 1.08],
        [x + Math.cos(b) * 1.08, 0.18, z + Math.sin(b) * 1.08],
        [x + Math.cos(b) * 1.08, 3.43, z + Math.sin(b) * 1.08],
        [x + Math.cos(a) * 1.08, 3.43, z + Math.sin(a) * 1.08],
      ].toReversed(),
      [0.62, 0.71, 0.7],
    );
  }
  tube(out, 'metal', [x, 0.1, z], [x, 3.5, z], 0.055, bronze, out.detail.tubeSides);
  for (let i = 0; i < 3; i++) {
    const a = 0.2 + (i * Math.PI * 2) / 3,
      p = [x + Math.cos(a) * 1.04, 0.2, z + Math.sin(a) * 1.04];
    face(out, 'clear_glass', [[x, 0.2, z], p, [p[0], 3.4, p[2]], [x, 3.4, z]], [0.57, 0.67, 0.68]);
    tube(out, 'metal', p, [p[0], 3.4, p[2]], 0.035, bronze, out.detail.tubeSides);
  }
}

function base(out, plan) {
  // As wide as the pilasters, which stand 0.35 m before the walls. Its top is the floor of the arcade.
  mappedSolid(
    out,
    'concrete',
    grow(out.detail.skyline ? farPlinth : plan, 0.4),
    footing,
    0,
    paving,
  );
  mappedCap(out, 'concrete', plan, 30, paving);
  precast(out, plan, 10, 30, 5, true);
  for (const { a, b, length, at, n } of edges(plan)) {
    const isNorth = a[0] > 55 && b[0] > 55;
    if (isNorth) {
      // Recess the entire frontage behind the current travertine arcade.
      grid(
        out,
        [at(0, 0, -5.3), at(length, 0, -5.3), at(length, 9.7, -5.3), at(0, 9.7, -5.3)],
        glass,
        3,
        5,
        0.1,
        bronze,
      );
      face(
        out,
        'travertine',
        [at(0, 9.9), at(length, 9.9), at(length, 9.9, -5.5), at(0, 9.9, -5.5)].toReversed(),
        pale,
      );
      // The arcade's two end walls; the side walls of the block are drawn from outside only.
      if (!out.detail.skyline) {
        const [u, v] = [0.55, length - 0.55];
        face(out, 'travertine', [at(u, 0), at(u, 0, -5.3), at(u, 9.9, -5.3), at(u, 9.9)], pale);
        face(out, 'travertine', [at(v, 0, -5.3), at(v, 0), at(v, 9.9), at(v, 9.9, -5.3)], pale);
      }
      const count = Math.max(1, Math.round(length / (out.detail.skyline ? 24.3 : 8.1)));
      for (let i = 0; i <= count; i++)
        relief(
          out,
          at,
          Math.max(0, (i * length) / count - 0.58),
          Math.min(length, (i * length) / count + 0.58),
          0,
          10,
          0.35,
          pale,
          'travertine',
        );
    } else {
      grid(
        out,
        [at(0, 0.35, -0.5), at(length, 0.35, -0.5), at(length, 9.85, -0.5), at(0, 9.85, -0.5)],
        glass,
        3.4,
        5,
        0.105,
        bronze,
      );
      const count = Math.max(1, Math.round(length / (out.detail.skyline ? 21.9 : 7.3)));
      for (let i = 0; i <= count; i++)
        relief(
          out,
          at,
          Math.max(0, (i * length) / count - 0.45),
          Math.min(length, (i * length) / count + 0.45),
          0,
          10,
          0.3,
          pale,
          'travertine',
        );
    }
    // Continuous pale fascia above the arcade; no solid wall across the entrance recess.
    pane(out, at, 0, length, 9.65, 10.02, 'travertine', pale, 0.35);
    if (!out.detail.skyline && Math.abs(n[2]) > 0.9 && length > 10) {
      for (let u = 3; u < length - 2; u += 9) {
        const p = at(u, 0, 0.7);
        box(out, 'metal', [p[0] - 0.8, 0, p[2] - 0.8], [p[0] + 0.8, 0.6, p[2] + 0.8], bronze);
        box(
          out,
          'concrete',
          [p[0] - 0.8, footing, p[2] - 0.8],
          [p[0] + 0.8, 0, p[2] + 0.8],
          paving,
        );
      }
    }
  }
  for (const z of [-4.7, 0, 4.7]) revolvingDoor(out, 52.1, z);
  // North entrance plaque and understated physical canopy lighting.
  if (!out.detail.skyline) box(out, 'metal', [51.35, 3.7, -10.2], [51.75, 4.25, 10.2], bronze);
  if (out.detail.lights)
    for (let z = -39; z <= 39; z += 3.25)
      box(out, 'metal', [53.8, 9.52, z - 0.045], [54.12, 9.57, z + 0.045], [0.9, 0.82, 0.61]);
}

function buildNative(out, mapped) {
  const parts = partsEvidence('metlife_building'),
    get = (id) =>
      clean(
        partPlan(
          mapped,
          parts.find((p) => p.id === id),
        ),
      ),
    shaft = get(137564641),
    lower = get(1487962793),
    upper = get(137565295);
  base(out, lower);
  mappedSolid(out, 'metal', upper, 30, 38, [0.3, 0.315, 0.31]);
  for (const { length, at } of edges(upper))
    grid(
      out,
      [at(0, 30.2, 0.03), at(length, 30.2, 0.03), at(length, 37.8, 0.03), at(0, 37.8, 0.03)],
      glass,
      2.1,
      3.8,
      0.1,
      [0.43, 0.44, 0.4],
    );
  for (const p of parts.filter((p) => p.id >= 1487962789 && p.id <= 1487962792))
    mappedSolid(out, 'concrete', clean(partPlan(mapped, p)), 30, 38, concrete);
  precast(out, shaft, 38, 84, 11);
  recess(out, shaft, 84, 88.2);
  precast(out, shaft, 88.2, 188.5, 24);
  recess(out, shaft, 188.5, 192.7);
  precast(out, shaft, 192.7, 232, 10);
  crown(out, shaft);
  // Separate terrace guard around the mapped podium roof; no giant tower bbox shell.
  for (const { a, b, length, at } of edges(lower)) {
    if (length < 3) continue;
    const guard = [
      at(0, 30.05, -0.35),
      at(length, 30.05, -0.35),
      at(length, 31.3, -0.35),
      at(0, 31.3, -0.35),
    ];
    grid(out, guard, [0.36, 0.46, 0.46], 2.8, 2, 0.055, bronze);
    if (!out.detail.skyline) face(out, 'glass', guard.toReversed(), [0.36, 0.46, 0.46]);
    if (out.detail.planters && Math.abs(a[1]) > 40 && Math.abs(b[1]) > 40)
      for (let u = 3; u < length - 3; u += 7) {
        const p = at(u, 30, -1.6);
        box(out, 'metal', [p[0] - 1.6, 30, p[2] - 0.55], [p[0] + 1.6, 30.7, p[2] + 0.55], bronze);
        box(
          out,
          'foliage',
          [p[0] - 1.5, 30.7, p[2] - 0.48],
          [p[0] + 1.5, 31.15, p[2] + 0.48],
          [0.16, 0.24, 0.125],
        );
      }
  }
}

const settings = {
  skyline: {
    skyline: true,
    far: true,
    rowStep: 100,
    pierStep: 0,
    fins: false,
    gridScale: 100,
    frames: false,
    columnStep: 4,
    crownStep: 12,
    louvrePitch: Infinity,
    flatSign: true,
    doorSides: 4,
    tubeSides: 4,
    lights: false,
    planters: false,
  },
  district: {
    far: true,
    rowStep: 3,
    pierStep: 4,
    fins: false,
    gridScale: 4,
    frames: false,
    columnStep: 2,
    crownStep: 4,
    louvrePitch: Infinity,
    flatSign: true,
    doorSides: 8,
    tubeSides: 4,
    lights: false,
    planters: false,
  },
  street: {
    stripReturns: true,
    far: false,
    rowStep: 1,
    pierStep: 1,
    fins: true,
    gridScale: 2,
    frames: false,
    columnStep: 1,
    crownStep: 1,
    louvrePitch: 1.68,
    flatSign: false,
    doorSides: 16,
    tubeSides: 6,
    lights: false,
    planters: true,
  },
  closeup: {
    far: false,
    rowStep: 1,
    pierStep: 1,
    fins: true,
    gridScale: 1,
    frames: true,
    columnStep: 1,
    crownStep: 1,
    louvrePitch: 0.84,
    flatSign: false,
    doorSides: 32,
    tubeSides: 8,
    lights: true,
    planters: true,
  },
};
function build(out, name, terraceCap = false) {
  const means = {
    concrete: [0.710816, 0.710816, 0.681928],
    foliage: [0.710816, 0.710816, 0.681928],
    travertine: [0.911101, 0.911101, 0.911101],
    metal: [0.908889, 0.908889, 0.908889],
  };
  const cfg = settings[name],
    target = {
      detail: cfg,
      terraceCap,
      ...Object.fromEntries(
        ['addTriangle', 'addQuad', 'addConvexPolygon'].map((k) => [
          k,
          (slot, r, p, n, uv, c) =>
            name === 'skyline'
              ? out[k](
                  'silhouette',
                  'palette:#ffffff',
                  p,
                  n,
                  uv,
                  means[slot] ? c.map((v, i) => v * means[slot][i]) : c,
                )
              : out[k](slot, r, p, n, uv, c),
        ]),
      ),
    };
  buildNative(target, mapped);
}
export const buildMetlifeReviewedMaster = (out) => build(out, 'closeup');
export const buildMetlifeSkyline = (out) => build(out, 'skyline');
export const buildMetlifeDistrict = (out) => build(out, 'district');
export const buildMetlifeStreet = (out) => build(out, 'street');
export const buildMetlifeCloseup = (out) => build(out, 'closeup', true);
