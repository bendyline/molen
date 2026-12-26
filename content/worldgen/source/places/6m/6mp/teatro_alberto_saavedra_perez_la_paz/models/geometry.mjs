/** Municipal theatre in its turquoise and white finish: five-bay front, low side wing and plain Indaburo flank. */
import {
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88 },
  stucco: { slot: 'trim', graph: 'stucco', roughness: 0.86 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.89 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.67, metallic: 0.13 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.79 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};
const turquoise = rgb('a8d2d2');
const turquoiseDeep = rgb('98c6c6');
const white = rgb('ebe9e2');
const relief = rgb('d3dcd8');
const cream = rgb('ddd5bd');
const creamStrip = rgb('e9e4d3');
const plinth = rgb('a5a297');
const flankPlinth = rgb('8f8d86');
const roofTint = rgb('6f665f');
const wood = rgb('8a5430');
const woodDark = rgb('5b3a26');
const pane = rgb('60717a');

// Levels in model metres. The square-on photograph gives them as shares of the mapped 18.7 m front.
const DOOR = 4.1;
const LEDGE = 4.75;
const SILL = 5.45;
const SPRING = 7.75;
const CAPITAL = 8.45;
const FRIEZE = 9.05;
const CORNICE = 10.15;
const ATTIC = 11;
const SIDE_TOP = 12;
const CROWN = 13;
const FLANK_EAVE = 9.55;
const RIDGE = 12.3;
const WING_TOP = 8.7;
const JOINT = -4.1;
const RIDGE_X = 7.1;
const point = ([x, z], y) => [x, y, z];
const frontF = wallFace(site.face.a, site.face.b);
const middle = frontF.length / 2;
const bays = [-6.05, -2.3, 0, 2.3, 6.05].map((u) => middle + u);
const lerp = (a, b, t) => a + (b - a) * t;
/** Open terrain along the front, in model metres. */
const plaza = (u) => lerp(site.grade.front[0], site.grade.front[1], u / frontF.length);

function panel(out, slot, F, l, r, a, b, d, color) {
  quad4(out, slot, F.P(l, a, d), F.P(r, a, d), F.P(r, b, d), F.P(l, b, d), color);
}
function cap(out, slot, ring, high, color) {
  const indices = earcut(ring.flat(), null, 2);
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((j) => ring[j]);
    const cross = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
    if (Math.abs(cross) < 0.0001) continue;
    const [q, t] = cross > 0 ? [b, c] : [c, b];
    tri(out, slot, point(a, high(a)), point(q, high(q)), point(t, high(t)), color);
  }
}
const zAt = (a, b, x) => a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
const [west, back, rear, corner, right, left, link, wingEnd] = site.outline;
const splitFront = [JOINT, zAt(link, left, JOINT)];
const splitBack = [JOINT, zAt(back, rear, JOINT)];
const hallHeight = ([x]) =>
  x < RIDGE_X
    ? lerp(FLANK_EAVE, RIDGE, (x - JOINT) / (RIDGE_X - JOINT))
    : lerp(FLANK_EAVE, RIDGE, Math.max(0, (18.4 - x) / (18.4 - RIDGE_X)));
const wingHeight = ([x]) => lerp(8, 8.6, (x + 15.6) / (JOINT + 15.6));

function wall(out, slot, a, b, y0, ya, yb, color) {
  quad4(out, slot, point(a, y0), point(b, y0), point(b, yb), point(a, ya), color);
}
function masses(out) {
  const splitBase = -1.5;
  // Hall: front, street corner, flank, back and the wall above the wing.
  const front = [splitFront, left, right, corner];
  for (let i = 0; i + 1 < front.length; i++) {
    const [a, b] = [front[i], front[i + 1]];
    wall(out, 'stone', a, b, site.foot, splitBase, splitBase, plinth);
    wall(out, 'plaster', a, b, splitBase, ATTIC, ATTIC, turquoise);
  }
  const top = 5;
  wall(out, 'stone', corner, rear, site.foot, top, top, flankPlinth);
  wall(out, 'plaster', corner, rear, top, FLANK_EAVE, hallHeight(rear), cream);
  const ridgeBack = [RIDGE_X, zAt(back, rear, RIDGE_X)];
  for (const [a, b] of [
    [rear, ridgeBack],
    [ridgeBack, splitBack],
  ]) {
    wall(out, 'stone', a, b, site.foot, 3.2, 3.2, flankPlinth);
    wall(out, 'plaster', a, b, 3.2, hallHeight(a), hallHeight(b), cream);
  }
  wall(out, 'plaster', splitBack, splitFront, 7.6, FLANK_EAVE, FLANK_EAVE, cream);
  const rise = lerp(FLANK_EAVE, RIDGE, 0.98);
  const frontRidge = [RIDGE_X, zAt(left, right, RIDGE_X)];
  cap(out, 'roof', outwardRing([splitFront, left, frontRidge, ridgeBack, splitBack]), hallHeight, roofTint);
  cap(
    out,
    'roof',
    outwardRing([frontRidge, right, corner, rear, ridgeBack]),
    hallHeight,
    roofTint.map((v) => v * 0.93),
  );
  // Inner side of the front above the lower roof, seen from the hills around the city.
  for (const [a, b] of [
    [corner, right],
    [left, splitFront],
  ])
    quad4(
      out,
      'plaster',
      point(a, Math.min(rise, hallHeight(a))),
      point(b, Math.min(rise, hallHeight(b))),
      point(b, ATTIC),
      point(a, ATTIC),
      cream,
    );
  // Wing.
  for (const [a, b] of [
    [wingEnd, link],
    [link, splitFront],
  ]) {
    wall(out, 'stone', a, b, site.foot, 0.75, 0.75, plinth);
    wall(out, 'plaster', a, b, 0.75, WING_TOP, WING_TOP, turquoise);
  }
  for (const [a, b] of [
    [splitBack, back],
    [back, west],
    [west, wingEnd],
  ]) {
    wall(out, 'stone', a, b, site.foot, 3.2, 3.2, flankPlinth);
    wall(out, 'plaster', a, b, 3.2, wingHeight(a), wingHeight(b), cream);
  }
  cap(
    out,
    'roof',
    outwardRing([wingEnd, link, splitFront, splitBack, back, west]),
    wingHeight,
    roofTint,
  );
}

/** Tall arched window: white arch and keystone, timber frame, two leaves and a fanlight. */
function archedWindow(out, F, u, detail) {
  const half = 0.66;
  const n = [4, 6, 8, 12][detail];
  const at = (a, r, d) => F.P(u + r * Math.cos(a), SPRING + r * Math.sin(a), d);
  panel(out, 'wood', F, u - half, u + half, SILL, SPRING, 0.04, wood);
  panel(out, 'glass', F, u - 0.5, detail ? u - 0.06 : u + 0.5, SILL + 0.2, SPRING - 0.1, 0.08, pane);
  if (detail) panel(out, 'glass', F, u + 0.06, u + 0.5, SILL + 0.2, SPRING - 0.1, 0.08, pane);
  for (let i = 0; i < n; i++) {
    const [a, b] = [(Math.PI * i) / n, (Math.PI * (i + 1)) / n];
    tri(out, 'wood', F.P(u, SPRING, 0.04), at(a, half, 0.04), at(b, half, 0.04), wood);
    if (detail) tri(out, 'glass', F.P(u, SPRING + 0.08, 0.08), at(a, 0.48, 0.08), at(b, 0.48, 0.08), pane);
    quad4(out, 'stucco', at(a, 0.95, 0.12), at(b, 0.95, 0.12), at(b, half, 0.12), at(a, half, 0.12), white);
    if (detail > 1)
      quad4(out, 'stucco', at(a, half, 0.12), at(b, half, 0.12), at(b, half, 0.03), at(a, half, 0.03), relief);
  }
  if (detail > 1) fbox(out, 'stucco', F, u - 0.17, u + 0.17, SPRING + 0.8, CAPITAL + 0.4, 0, 0.26, white);
}
function balustrade(out, F, u, half, detail) {
  if (detail < 2) {
    panel(out, 'stucco', F, u - half, u + half, LEDGE, SILL, 0.09, relief);
    return;
  }
  panel(out, 'stucco', F, u - half, u + half, LEDGE, SILL, 0.05, turquoiseDeep);
  fbox(out, 'stucco', F, u - half, u + half, SILL - 0.13, SILL, 0.05, 0.3, white);
  const n = detail === 3 ? 7 : 5;
  for (let i = 0; i < n; i++) {
    const x = u - half + ((i + 0.5) * 2 * half) / n;
    fbox(out, 'stucco', F, x - 0.055, x + 0.055, LEDGE, SILL - 0.13, 0.12, 0.24, white);
  }
}
function slimPilaster(out, F, u, half, detail) {
  fbox(out, 'stucco', F, u - half, u + half, LEDGE, SPRING - 0.3, 0, 0.16, white);
  if (detail) fbox(out, 'stucco', F, u - half - 0.07, u + half + 0.07, SPRING - 0.3, SPRING, 0, 0.24, white);
}
/** Wide pilaster with a white outlined panel and a broad capital. */
function greatPilaster(out, F, u, half, ground, detail) {
  fbox(out, 'stone', F, u - half - 0.05, u + half + 0.05, site.foot, ground + 0.85, 0, 0.36, plinth);
  fbox(out, 'plaster', F, u - half, u + half, ground + 0.85, CAPITAL, 0, 0.28, turquoise);
  fbox(out, 'stucco', F, u - half - 0.1, u + half + 0.1, CAPITAL, FRIEZE, 0, 0.42, white);
  if (detail < 1) return;
  const [y0, y1, w] = [ground + 1.25, CAPITAL - 0.35, half * 0.62];
  for (const side of [-1, 1])
    panel(out, 'stucco', F, u + side * w - 0.05, u + side * w + 0.05, y0, y1, 0.31, white);
  if (detail < 2) return;
  for (const y of [y0, y1 - 0.1]) panel(out, 'stucco', F, u - w + 0.05, u + w - 0.05, y, y + 0.1, 0.31, white);
  for (const side of [-1, 1])
    fbox(out, 'stucco', F, u + side * half * 0.5 - 0.13, u + side * half * 0.5 + 0.13, FRIEZE, CORNICE, 0.1, 0.5, white);
}
/** Timber street door between white piers, under one shared head line. */
function streetDoor(out, u, half, detail) {
  const F = frontF;
  const foot = plaza(u) + 0.05;
  panel(out, 'stone', F, u - half, u + half, site.foot, foot, 0.12, plinth);
  panel(out, 'wood', F, u - half, u + half, foot, DOOR, 0.04, detail ? woodDark : wood);
  if (detail < 1) return;
  for (const side of [-1, 1]) {
    const x = u + side * half * 0.5;
    const w = half * 0.42;
    panel(out, 'wood', F, x - w, x + w, foot + 0.12, DOOR - 1, 0.08, wood);
    panel(out, 'wood', F, x - w, x + w, DOOR - 0.88, DOOR - 0.12, 0.08, detail > 1 ? woodDark : wood);
  }
}

/** The cornice, side attic and raised centre as one stepped profile over the front and the street corner. */
function crown(out, F, u0, u1, detail) {
  const strips = detail
    ? [
        [FRIEZE, FRIEZE + 0.14, 0.18, white],
        [FRIEZE + 0.3, FRIEZE + 0.78, 0.1, relief],
        [CORNICE - 0.12, CORNICE + 0.33, 0.5, white],
        [CORNICE + 0.33, ATTIC, 0.78, white],
      ]
    : [[CORNICE, ATTIC, 0.7, white]];
  for (const [y0, y1, d, color] of strips)
    fbox(out, 'stucco', F, u0, u1, y0, y1, 0, d, color, { bottom: d > 0.4 });
  fbox(out, 'plaster', F, u0, u1, ATTIC, SIDE_TOP - 0.28, -0.5, 0.06, turquoise);
  fbox(out, 'stucco', F, u0, u1, SIDE_TOP - 0.28, SIDE_TOP, -0.56, 0.2, white, { bottom: true });
  if (detail > 1) panel(out, 'stucco', F, u0 + 0.5, u1 - 0.5, ATTIC + 0.18, ATTIC + 0.5, 0.1, relief);
}
function front(out, detail) {
  const F = frontF;
  const doors = [1.05, 0.88, 0.88, 0.88, 1.05];
  bays.forEach((u, i) => {
    streetDoor(out, u, doors[i], detail);
    archedWindow(out, F, u, detail);
    balustrade(out, F, u, 0.72, detail);
  });
  // White piers beside the doors, then the ledge that carries the balustrades.
  const piers = [
    [bays[0] - 1.28, 0.22],
    [bays[0] + 1.28, 0.22],
    [bays[1] - 1.12, 0.22],
    [(bays[1] + bays[2]) / 2, 0.26],
    [(bays[2] + bays[3]) / 2, 0.26],
    [bays[3] + 1.12, 0.22],
    [bays[4] - 1.28, 0.22],
    [bays[4] + 1.28, 0.22],
  ];
  for (const [u, half] of piers) {
    fbox(out, 'stucco', F, u - half, u + half, plaza(u) + 0.35, DOOR, 0, 0.24, white);
    if (detail) fbox(out, 'stone', F, u - half - 0.03, u + half + 0.03, site.foot, plaza(u) + 0.35, 0, 0.29, plinth);
  }
  for (const [a, b] of [
    [bays[0] - 1.52, bays[0] + 1.52],
    [bays[1] - 1.36, bays[3] + 1.36],
    [bays[4] - 1.52, bays[4] + 1.52],
  ]) {
    fbox(out, 'stucco', F, a, b, DOOR, LEDGE - 0.16, 0, 0.3, relief, { bottom: true });
    fbox(out, 'stucco', F, a - 0.04, b + 0.04, LEDGE - 0.16, LEDGE, 0, 0.42, white, { bottom: true });
  }
  for (const u of [bays[0], bays[4]])
    for (const side of [-1, 1]) slimPilaster(out, F, u + side * 1.18, 0.2, detail);
  for (const u of [bays[1] - 1.13, (bays[1] + bays[2]) / 2, (bays[2] + bays[3]) / 2, bays[3] + 1.13])
    slimPilaster(out, F, u, 0.17, detail);
  for (const u of [middle - 4.12, middle + 4.12]) greatPilaster(out, F, u, 0.55, plaza(u), detail);
  for (const u of [0.62, F.length - 0.62]) greatPilaster(out, F, u, 0.52, plaza(u), detail);

  crown(out, F, 0, F.length, detail);
  // Raised centre with its deep cap, the city arms and two masks.
  const [c0, c1] = [middle - 4.75, middle + 4.75];
  fbox(out, 'plaster', F, c0, c1, ATTIC, CROWN - 0.5, -0.8, 0.22, turquoise);
  fbox(out, 'stucco', F, c0 - 0.16, c1 + 0.16, CROWN - 0.5, CROWN, -0.9, 0.44, white, { bottom: true });
  if (detail < 1) return;
  const round = (u, y, rx, ry, d, sides, color) => {
    for (let i = 0; i < sides; i++) {
      const p = (k) =>
        F.P(u + rx * Math.cos((2 * Math.PI * k) / sides), y + ry * Math.sin((2 * Math.PI * k) / sides), d);
      tri(out, 'stucco', F.P(u, y, d), p(i), p(i + 1), color);
    }
  };
  round(middle, 11.75, 0.62, 0.66, 0.3, detail > 1 ? 12 : 8, white);
  if (detail > 1)
    for (const side of [-1, 1]) {
      round(middle + side * 2.35, 11.75, 0.34, 0.34, 0.3, 10, relief);
      fbox(out, 'stucco', F, middle + side * 4.1 - 0.4, middle + side * 4.1 + 0.4, ATTIC, CROWN - 0.5, 0.22, 0.32, turquoise);
    }
}
function streetCorner(out, detail) {
  const F = wallFace(site.side.a, site.side.b);
  greatPilaster(out, F, F.length / 2, 0.75, lerp(site.grade.front[1], site.grade.flank[0], 0.5), detail);
  crown(out, F, 0.02, F.length, detail);
}
/** Lower wing in the same finish: two doors, two pedimented windows and a plain parapet. */
function wing(out, detail) {
  const F = wallFace(site.wing.a, site.wing.b);
  const ground = (u) => lerp(site.grade.wing[0], site.grade.wing[1], u / F.length);
  fbox(out, 'stucco', F, 0.02, F.length - 0.02, 7.7, 7.98, 0, 0.32, white, { bottom: true });
  fbox(out, 'stucco', F, 0.02, F.length - 0.02, WING_TOP - 0.2, WING_TOP, -0.3, 0.14, white, { bottom: true });
  fbox(out, 'stucco', F, 0.02, F.length - 0.02, 3.95, 4.15, 0, 0.16, white, { bottom: true });
  for (const u of [F.length * 0.27, F.length * 0.73]) {
    panel(out, 'stone', F, u - 0.8, u + 0.8, site.foot, ground(u) + 0.05, 0.1, plinth);
    panel(out, 'wood', F, u - 0.8, u + 0.8, ground(u) + 0.05, 3.15, 0.05, woodDark);
    panel(out, 'glass', F, u - 0.55, u + 0.55, 4.45, 6.6, 0.05, pane);
    if (detail < 1) continue;
    for (const side of [-1, 1]) fbox(out, 'stucco', F, u + side * 0.68 - 0.13, u + side * 0.68 + 0.13, 4.45, 6.6, 0, 0.12, white);
    fbox(out, 'stucco', F, u - 0.95, u + 0.95, 6.6, 6.78, 0, 0.22, white, { bottom: true });
    tri(out, 'stucco', F.P(u - 0.95, 6.78, 0.16), F.P(u + 0.95, 6.78, 0.16), F.P(u, 7.3, 0.16), white);
    if (detail > 1) fbox(out, 'stucco', F, u - 0.8, u + 0.8, 4.25, 4.45, 0, 0.4, white, { bottom: true });
  }
}
/** Plain side wall on Calle Indaburo: pale strips over a tall grey base, one doorway and deep eaves. */
function flank(out, detail) {
  const F = wallFace(site.flank.a, site.flank.b);
  const n = 9;
  for (let i = 1; i < n; i++) {
    const u = (F.length * i) / n;
    const step = detail ? 0.14 : 0.1;
    if (detail) fbox(out, 'stucco', F, u - 0.22, u + 0.22, 5, FLANK_EAVE, 0, step, creamStrip);
    else panel(out, 'stucco', F, u - 0.25, u + 0.25, 5, FLANK_EAVE, step, creamStrip);
  }
  const door = F.length / 6;
  panel(out, 'wood', F, door - 1.1, door + 1.1, lerp(site.grade.flank[0], site.grade.flank[1], 1 / 6), 5.9, 0.06, woodDark);
  // Tiled edge and boarded underside of the eaves.
  const [y0, y1] = [FLANK_EAVE - 0.24, FLANK_EAVE - 0.02];
  const [a, b] = [1.2, F.length];
  quad4(out, 'stucco', F.P(a, y0, 0), F.P(b, y0, 0), F.P(b, y0, 0.7), F.P(a, y0, 0.7), creamStrip);
  quad4(out, 'roof', F.P(a, y0, 0.7), F.P(b, y0, 0.7), F.P(b, y1, 0.7), F.P(a, y1, 0.7), roofTint);
  quad4(
    out,
    'roof',
    F.P(a, y1, 0.7),
    F.P(b, y1, 0.7),
    F.P(b, hallHeight(rear), 0),
    F.P(a, FLANK_EAVE + 0.02, 0),
    roofTint,
  );
  tri(out, 'roof', F.P(a, y0, 0), F.P(a, y0, 0.7), F.P(a, y1, 0.7), roofTint);
  tri(out, 'roof', F.P(b, y0, 0.7), F.P(b, y0, 0), F.P(b, y1, 0.7), roofTint);
}
function build(out, detail) {
  masses(out);
  front(out, detail);
  streetCorner(out, detail);
  wing(out, detail);
  flank(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
