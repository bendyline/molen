/**
 * Tung Wah Hospital's 1934 Main Block in Sheung Wan, May 2025.
 *
 * Local frame: x runs along Po Yan Street from the southwest to the northeast end, +z faces the street. Porch, canopy,
 * bays and storeys follow the open photographs named in reference-rights/open-review.md.
 */
import { readFileSync } from 'node:fs';
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  triangle,
} from '../../../../../../../../packages/worldgen/scripts/heritage-tower-detail-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

const read = (name) => JSON.parse(readFileSync(new URL(`../${name}.json`, import.meta.url)));
const plan = read('plan-controls'),
  S = plan.section;
const [outline] = read('map-frame').geometry.polygons,
  [start, end] = S.axis.map((i) => outline[i]);
const axis = end.map((v, i) => v - start[i]),
  [c, s] = axis.map((v) => v / Math.hypot(...axis));
const world = (x, y, z) => [x * c - z * s, y, x * s + z * c];
const local = outline.map(([x, z]) => [x * c + z * s, -x * s + z * c]);
const extent = (k) => [Math.min(...local.map((p) => p[k])), Math.max(...local.map((p) => p[k]))];
const [X0, X1] = extent(0),
  [Z0, Z1] = extent(1);
const surfaces = {
  render: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94, metallic: 0 },
  trim: { slot: 'trim', graph: 'stone_granite', roughness: 0.92, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  inset: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.73, metallic: 0 },
};
const tone = Object.fromEntries(
  Object.entries({
    cream: 'e0d3a2',
    pale: 'ebe4c6',
    strip: 'd9c792',
    loggia: 'dcbf87',
    band: '96565a',
    granite: 'c9c5bf',
    paving: 'bdb9b0',
    roof: '9c9c8d',
    eave: 'cfc6a6',
    glass: '5d6d70',
    bar: 'd8dad4',
    dark: '3d2624',
    gold: 'c08f2c',
  }).map(([key, v]) => [key, rgb(v)]),
);
const UP = [0, 1, 0],
  DOWN = [0, -1, 0];
function draw(out, slot, p, dir, color) {
  const n = normalFor(...p);
  if (!n.some(Boolean)) return;
  (p.length === 3 ? triangle : face)(
    out,
    slot,
    n.reduce((sum, v, i) => sum + v * dir[i], 0) > 0 ? p : p.toReversed(),
    color,
  );
}
/** Wall planes: `along` is x on the street and court sides (sign of z) and z on the two ends (sign of x). */
const side = (z, sign) => ({ n: world(0, 0, sign), p: (x, y, d) => world(x, y, z + sign * d) });
const gable = (x, sign) => ({ n: world(sign, 0, 0), p: (z, y, d) => world(x + sign * d, y, z) });
function panel(out, slot, f, l, r, b, t, d, color) {
  draw(out, slot, [f.p(l, b, d), f.p(r, b, d), f.p(r, t, d), f.p(l, t, d)], f.n, color);
}
function level(out, slot, [x0, x1, z0, z1], y, color, dir = UP) {
  draw(out, slot, [world(x0, y, z0), world(x1, y, z0), world(x1, y, z1), world(x0, y, z1)], dir, color);
}
/** Closed block; `underside` for the ones that hang free. */
function box(out, slot, [x0, x1, z0, z1], lo, hi, color, underside = false) {
  panel(out, slot, side(z1, 1), x0, x1, lo, hi, 0, color);
  panel(out, slot, side(z0, -1), x0, x1, lo, hi, 0, color);
  panel(out, slot, gable(x1, 1), z0, z1, lo, hi, 0, color);
  panel(out, slot, gable(x0, -1), z0, z1, lo, hi, 0, color);
  level(out, slot, [x0, x1, z0, z1], hi, color);
  if (underside) level(out, slot, [x0, x1, z0, z1], lo, color, DOWN);
}
/** A steel window: pale surround, panes, bars, and the row of small teeth under its sill. */
function sash(out, f, u, y, w, h, lod, teeth = true) {
  const r = w / 2;
  if (lod >= 1) panel(out, 'render', f, u - r - 0.08, u + r + 0.08, y - 0.1, y + h + 0.08, 0.05, tone.pale);
  panel(out, 'inset', f, u - r, u + r, y, y + h, lod === 0 ? 0.05 : 0.09, tone.glass);
  if (lod >= 2) {
    const n = Math.max(2, Math.round(w / 0.8));
    for (let k = 1; k < n; k++)
      panel(out, 'render', f, u - r + (w * k) / n - 0.025, u - r + (w * k) / n + 0.025, y, y + h, 0.125, tone.bar);
    if (h > 1) panel(out, 'render', f, u - r, u + r, y + h * 0.66 - 0.025, y + h * 0.66 + 0.025, 0.125, tone.bar);
  }
  if (lod >= 3 && teeth && w > 2)
    for (let k = 0; k < 9; k++) {
      const m = u - r + (w * (k + 0.5)) / 9;
      panel(out, 'render', f, m - 0.06, m + 0.06, y - 0.42, y - 0.14, 0.05, tone.band);
    }
}

const HALF = S.portico.halfWidth,
  FRONT = Z1 + S.portico.projection,
  FLOOR = S.portico.floor,
  CEILING = S.portico.ceiling,
  BACK = FRONT - S.portico.depth;
const [CORNICE, EAVE, ROOF, FOOT] = [S.cornice, S.eave, S.roof, S.foot];
const UPPER = S.upperSills,
  LOWER = S.lowerSills;

function bands(out, f, l, r) {
  for (const [lo, hi] of S.redBands) panel(out, 'render', f, l, r, lo, hi, 0.07, tone.band);
}
function mainBlock(out, lod) {
  const street = side(Z1, 1),
    middle = side(FRONT, 1),
    court = side(Z0, -1),
    northeast = gable(X1, 1),
    southwest = gable(X0, -1);
  for (const [l, r] of [
    [X0, -HALF],
    [HALF, X1],
  ]) {
    panel(out, 'render', street, l, r, FOOT, CORNICE, 0, tone.cream);
    panel(out, 'render', street, l, r, CORNICE, EAVE, 0, tone.pale);
    bands(out, street, l, r);
  }
  for (const [f, l, r] of [
    [court, X0, X1],
    [northeast, Z0, Z1],
    [southwest, Z0, Z1],
  ]) {
    panel(out, 'render', f, l, r, FOOT, CORNICE, 0, tone.cream);
    panel(out, 'render', f, l, r, CORNICE, EAVE, 0, tone.pale);
    bands(out, f, l, r);
  }
  // The middle of the street front stands forward over the portico.
  panel(out, 'render', middle, -HALF, HALF, CORNICE, EAVE, 0, tone.pale);
  bands(out, middle, -HALF, HALF);
  for (const sign of [-1, 1]) panel(out, 'render', gable(sign * HALF, sign), Z1, FRONT, CEILING, EAVE, 0, tone.cream);
  if (lod >= 1)
    for (const [l, r] of [
      [-HALF, -HALF + 1.15],
      [-2.27, -1.57],
      [1.57, 2.27],
      [HALF - 1.15, HALF],
    ])
      panel(out, 'render', middle, l, r, S.redBands[0][1], S.redBands[1][0], 0.045, tone.strip);
  // The red cornice over portico and ground storey, a slab round the three open sides.
  const lip = 0.24,
    [lo, hi] = [CORNICE - 0.3, CORNICE];
  for (const range of [
    [X0, -HALF - 0.45, Z1, Z1 + lip],
    [HALF + 0.45, X1 + lip, Z1, Z1 + lip],
    [X1, X1 + lip, Z0, Z1],
    [-HALF - 0.45, HALF + 0.45, Z1, FRONT + 0.5],
  ])
    box(out, 'render', range, lo, hi, tone.band, true);

  // Windows: three wide bays in the middle, one wide bay on either side of it, and narrow slits at the northeast end.
  for (const [k, y] of UPPER.entries()) {
    const h = S.upperHeights[k];
    for (const x of [-3.92, 0, 3.92]) {
      if (k === 1 && x === 0) continue; // blank panel under the third row
      sash(out, middle, x, y, 3, h, lod, k > 0);
    }
    for (const x of [-15.9, -9.6, 9.6]) sash(out, street, x, y, 2.9, h, lod, k > 0);
    for (const dy of [0.05, h - 0.5]) sash(out, street, 15.9, y + dy, 2.7, 0.45, lod, false);
    for (let i = 0; i < 6; i++) sash(out, court, X0 + ((X1 - X0) * (i + 0.5)) / 6, y, 2.6, h, lod, false);
    for (const z of [-5.6, 2.4]) sash(out, northeast, z, y, 1.25, h, lod, false);
  }
  for (const [y, h] of LOWER) {
    for (const x of [-15.9, -9.6, 9.6, 15.9]) sash(out, street, x, y, 2.9, h, lod, false);
    for (let i = 0; i < 6; i++) sash(out, court, X0 + ((X1 - X0) * (i + 0.5)) / 6, y, 2.6, h, lod, false);
    sash(out, northeast, 2.4, y, 1.25, h, lod, false);
  }

  // Deep flat eaves toward the street and the court at the northeast end; the other two sides join other wings.
  box(out, 'render', [X0, X1 + 1.05, Z0 - 0.25, Z1 + 1.1], EAVE, ROOF, tone.eave, true);
  box(out, 'render', [-HALF - 1.05, HALF + 1.05, Z1 + 1.1, FRONT + 1.1], EAVE, ROOF, tone.eave, true);
  // The edge of the eaves carries a thin red-brown line.
  for (const [g, l, r] of [
    [side(FRONT + 1.1, 1), -HALF - 1.05, HALF + 1.05],
    [side(Z1 + 1.1, 1), X0, -HALF - 1.05],
    [side(Z1 + 1.1, 1), HALF + 1.05, X1 + 1.05],
    [gable(X1 + 1.05, 1), Z0 - 0.25, Z1 + 1.1],
  ]) {
    panel(out, 'render', g, l, r, ROOF - 0.12, ROOF - 0.01, 0.03, tone.band);
    for (const [y, dir] of [
      [ROOF - 0.12, DOWN],
      [ROOF - 0.01, UP],
    ])
      draw(out, 'render', [g.p(l, y, 0), g.p(r, y, 0), g.p(r, y, 0.03), g.p(l, y, 0.03)], dir, tone.band);
  }
  level(out, 'roof', [X0 + 0.3, X1 + 0.75, Z0 + 0.05, Z1 + 0.8], ROOF + 0.03, tone.roof);
  if (lod >= 1) {
    box(out, 'render', [-9.3, -4.5, -3.7, 0.65], ROOF, ROOF + 1.51, tone.cream);
    if (lod >= 2) box(out, 'roof', [-9.48, -4.3, -3.86, 0.81], ROOF + 1.5, ROOF + 1.72, tone.roof, true);
  }
}

/** Recessed entrance loggia: two round granite columns between pairs of square piers. */
function portico(out, lod) {
  const jamb = HALF - 1.3;
  box(out, 'trim', [-HALF, HALF, BACK, FRONT + 0.06], FOOT, FLOOR, tone.paving);
  panel(out, 'render', side(BACK, 1), -jamb, jamb, FLOOR, CEILING, 0, tone.loggia);
  for (const sign of [-1, 1]) {
    const x = [sign * jamb, sign * HALF].sort((a, b) => a - b);
    panel(out, 'render', gable(sign * jamb, -sign), BACK, FRONT - 0.3, FLOOR, CEILING, 0, tone.loggia);
    panel(out, 'render', side(FRONT - 0.3, 1), ...x, FLOOR, CEILING, 0, tone.cream);
    panel(out, 'render', gable(sign * HALF, sign), Z1, FRONT - 0.3, FLOOR, CEILING, 0, tone.cream);
    for (const [near, far, z] of [
      [jamb - 0.06, jamb + 0.58, FRONT - 0.02],
      [HALF - 0.58, HALF + 0.06, FRONT - 0.12],
    ]) {
      const pier = [sign * near, sign * far].sort((a, b) => a - b);
      box(out, 'trim', [...pier, FRONT - 0.62, z], FLOOR, CEILING, tone.granite);
      if (lod >= 1)
        box(out, 'trim', [pier[0] - 0.06, pier[1] + 0.06, FRONT - 0.66, z + 0.07], CEILING - 0.27, CEILING - 0.01, tone.granite, true);
    }
    if (lod >= 1) panel(out, 'inset', gable(sign * jamb, -sign), BACK + 0.75, BACK + 1.75, FLOOR + 0.02, FLOOR + 2.35, 0.03, tone.dark);
  }
  level(out, 'render', [-HALF, HALF, BACK, FRONT], CEILING, tone.pale, DOWN);
  panel(out, 'render', side(FRONT, 1), -HALF, HALF, CEILING, CORNICE - 0.3, 0, tone.cream);
  for (const x of [-S.portico.columnX, S.portico.columnX]) {
    const z = FRONT - 0.42,
      base = FLOOR + 0.5,
      [ax, , az] = world(x, 0, z);
    box(out, 'trim', [x - 0.44, x + 0.44, z - 0.44, z + 0.44], FLOOR, base, tone.granite);
    const rings = [
      [base, 0.41],
      [base + 0.16, 0.41],
      [base + 0.2, 0.33],
      [CEILING - 0.42, 0.275],
      [CEILING - 0.2, 0.4],
    ].map(([y, r]) => radialRing(y, r, r, lod === 0 ? 6 : lod === 1 ? 8 : 14, [ax, az]));
    loft(out, 'trim', rings, tone.granite, { cap: false });
    box(out, 'trim', [x - 0.44, x + 0.44, z - 0.44, z + 0.44], CEILING - 0.2, CEILING, tone.granite, true);
  }
  const back = side(BACK, 1);
  panel(out, 'inset', back, -1.05, 1.05, FLOOR + 0.02, FLOOR + 3.35, 0.05, tone.dark);
  if (lod >= 1) {
    panel(out, 'inset', back, -1.05, 1.05, FLOOR + 4.05, FLOOR + 4.95, 0.05, tone.dark);
    panel(out, 'inset', back, -0.6, 0.6, FLOOR + 0.1, FLOOR + 2.4, 0.08, tone.glass);
    // Gilded couplet boards on either side of the assembly hall door.
    for (const sign of [-1, 1])
      if (lod === 1) panel(out, 'render', back, ...[sign * 1.5, sign * 5].sort((a, b) => a - b), FLOOR + 1.35, FLOOR + 4.95, 0.04, tone.gold);
      else
        for (let k = 0; k < 7; k++) {
          const x = sign * (1.66 + 0.52 * k);
          panel(out, 'render', back, x - 0.16, x + 0.16, FLOOR + 1.35, FLOOR + 4.95, 0.07, tone.gold);
        }
  }
  if (lod >= 2) {
    panel(out, 'inset', back, -0.035, 0.035, FLOOR + 0.1, FLOOR + 2.4, 0.11, tone.dark);
    const f = back,
      ring = Array.from({ length: 10 }, (_, k) => {
        const a = (k * Math.PI) / 5;
        return f.p(0.29 * Math.cos(a), FLOOR + 3.7 + 0.31 * Math.sin(a), 0.07);
      });
    for (let k = 1; k < 9; k++) draw(out, 'render', [ring[0], ring[k], ring[k + 1]], f.n, tone.bar);
  }
  // Steps between low granite blocks, down to the level forecourt with a wall at its lower end.
  const n = lod === 0 ? 2 : 4,
    rise = (FLOOR - S.forecourt.level) / n,
    tread = 1.32 / n,
    z = FRONT + 0.06;
  for (let i = 1; i < n; i++) box(out, 'trim', [-jamb, jamb, z + tread * (i - 1), z + tread * i], FOOT, FLOOR - rise * i, tone.granite);
  for (const x of [-S.portico.columnX, S.portico.columnX])
    box(out, 'trim', [x - 0.46, x + 0.46, z, z + 1.2], FOOT, FLOOR - 0.05, tone.granite);
  for (const sign of [-1, 1])
    box(out, 'trim', [...[sign * jamb, sign * HALF].sort((a, b) => a - b), z, z + 1.32], FOOT, FLOOR - 0.03, tone.granite);
  const [f0, f1] = S.forecourt.x,
    edge = S.forecourt.front;
  box(out, 'trim', [f0, f1, Z1, edge], FOOT, S.forecourt.level, tone.paving);
  if (lod >= 1) box(out, 'render', [f1 - 0.25, f1, Z1, edge], S.forecourt.level, S.forecourt.level + 0.95, tone.cream);
}

/** The covered drive at the northeast end, with the name of the building on its beam. */
function canopy(out, lod) {
  const { x, z, soffit, top } = S.canopy,
    [x0, x1] = [X1, X1 + x];
  box(out, 'render', [x0, x1, ...z], soffit, top - 0.42, tone.cream, true);
  box(out, 'render', [x0, x1 + 0.12, z[0] - 0.12, z[1] + 0.12], top - 0.42, top - 0.24, tone.band, true);
  box(out, 'render', [x0, x1, ...z], top - 0.24, top, tone.pale);
  for (const [i, end] of z.entries()) {
    const cz = end + (i ? -0.35 : 0.35),
      [ax, , az] = world(x1 - 0.4, 0, cz);
    loft(
      out,
      'render',
      [
        [S.canopy.foot, 0.25],
        [soffit - 0.25, 0.22],
        [soffit - 0.12, 0.32],
        [soffit, 0.32],
      ].map(([y, r]) => radialRing(y, r, r, lod === 0 ? 4 : lod === 1 ? 6 : 12, [ax, az])),
      tone.strip,
      { cap: false },
    );
  }
  // The side door under the canopy, up a few steps from the court.
  const f = gable(X1, 1),
    sill = S.canopy.court + 0.9;
  if (lod >= 1) panel(out, 'inset', f, -2.6, -1.2, sill, sill + 2.2, 0.04, tone.dark);
  for (let i = 0; i < (lod >= 2 ? 5 : 1); i++) {
    const w = lod >= 2 ? 0.95 + 0.28 * i : 1.5;
    box(out, 'trim', [X1 + (i ? w - 0.28 : 0), X1 + w, -2.8, -1], S.canopy.foot, sill - 0.18 * i, tone.granite);
  }
  if (lod >= 2) {
    // A dark line stands for the painted name on both faces of the beam.
    for (const g of [side(z[0], -1), side(z[1], 1)]) panel(out, 'inset', g, x0 + 1.3, x1 - 1.3, soffit + 0.18, soffit + 0.42, 0.02, tone.dark);
  }
}

function build(out, lod) {
  mainBlock(out, lod);
  portico(out, lod);
  canopy(out, lod);
}
export const hospitalSkyline = (out) => build(out, 0);
export const hospitalDistrict = (out) => build(out, 1);
export const hospitalStreet = (out) => build(out, 2);
export const hospitalCloseup = (out) => build(out, 3);
const camera = world(37, 19, 53),
  lookAt = world(1, 4.5, 2),
  recipe = 'tung-wah-hospital-model.mjs';
export const hospitalModel = {
  id: plan.model,
  key: plan.model,
  title: plan.title,
  cell: plan.cell,
  wikidataId: plan.wikidataId,
  recipe,
  recipeDependencies: ['heritage-tower-detail-mesh.mjs'],
  surfaces,
  build: hospitalCloseup,
  category: 'landmark',
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'active-geographic-preview',
  orientationPolicy: 'approximate-visualization',
  progressLedger: 'qualla-003.PROGRESS.md',
  brief:
    'The 1934 Main Block of Tung Wah Hospital in Sheung Wan: a cream front to Po Yan Street with red-brown bands, wide steel windows and deep flat eaves, a recessed granite portico in its middle and a covered drive at the northeast end.',
  camera,
  lookAt,
  sunDirection: world(16, 25, 19),
  portableGroundY: -5.05,
  mediumFiContext: {
    scale: 0.95,
    groundY: -4.9,
  },
  buildingCutout: { outline, minimumCoverage: 0.87, basis: 'Named historic Main Block footprint.' },
  embeddedCanonicalGraphs: ['plaster_lime', 'stone_granite', 'concrete_plain'],
  qaCameras: [
    { name: 'granite-portico', position: world(5, -0.6, 21), lookAt: world(0, 0.2, 7) },
    { name: 'po-yan-street-front', position: world(-20, 6, 42), lookAt: world(0, 5, 0) },
    { name: 'court-canopy', position: world(37, 0.5, -19), lookAt: world(19, -1, -3) },
    { name: 'court-side-and-roof', position: world(-30, 32, -40), lookAt: world(0, 6, 0) },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: `main-block-${reviewLod}`,
    position: camera,
    lookAt,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: `content/worldgen/source/places/${plan.cell}/${plan.model}/models/${recipe}`,
    level: 'skyline',
    export: 'hospitalSkyline',
    errorMeters: 0.63,
    surfaces,
    authoredLevels: Object.fromEntries(
      [
        ['district', 'hospitalDistrict', 0.29],
        ['street', 'hospitalStreet', 0.12],
        ['closeup', 'hospitalCloseup', 0.042],
      ].map(([level, name, errorMeters]) => [level, { export: name, errorMeters, surfaces }]),
    ),
  },
  limitations: plan.limitations,
  sourceLicense:
    'Original geometry under the repository license. The mapped outline is ODbL. The Qualla reference is CC0 own work by Suwm HorC POONZ.',
};
