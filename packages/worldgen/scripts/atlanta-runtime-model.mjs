/** Atlanta's Bank of America Plaza: granite piers, stepped corner masses, open tube crown and obelisk. */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beam, loft, sphere } from './authored-structure-mesh.mjs';
import {
  clockwise,
  face,
  mappedCap,
  mappedSolid,
  rotatedBuilder,
  tri,
} from './signature-tower-expansion-models.mjs';
import { box, tube } from './structure-mesh.mjs';
import { structureSourcePath } from './structure-source-paths.mjs';

// Heights over the plaza at the south and east portals (312.45 m, public-domain USGS laser survey of 2018).
// The street falls 3.6 m to the north portal's terrace foot and 6.2 m to the west wing's outer end.
const footing = -3.8,
  wingFloor = -3.15,
  wingRoof = 8.55,
  wingFooting = -7,
  northPortal = 1;
const granite = [0.47, 0.3, 0.275],
  glass = [0.065, 0.1, 0.115],
  metal = [0.22, 0.135, 0.105],
  gold = [0.72, 0.49, 0.12];
const rect = (x0, z0, x1, z1) =>
  clockwise([
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ]);
function edges(plan) {
  return plan.map((a, i) => {
    const b = plan[(i + 1) % plan.length],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    return {
      index: i,
      l,
      a,
      b,
      at: (x, y, d = 0) => [a[0] + u[0] * x - u[1] * d, y, a[1] + u[1] * x + u[0] * d],
    };
  });
}
function panel(out, slot, at, x0, x1, y0, y1, color, d = 0) {
  face(out, slot, [at(x0, y0, d), at(x1, y0, d), at(x1, y1, d), at(x0, y1, d)], color);
}
// Plan and heights over the plaza from the public-domain USGS laser survey of 2018; the bay rhythm from
// open photographs, whose ten central ribbons measure 15.2 m: a module of five feet.
const M = 1.524,
  WALL = 24.7,
  RIB = 0.25,
  ROOF = 229.9,
  PORTAL_FRONT = 31,
  PORTAL_ROOF = 13.2,
  CAPITAL = 21.2,
  LOWER = 168.8,
  MIDDLE = 212.2;
const vision = [0.08, 0.122, 0.142],
  spandrel = [0.045, 0.069, 0.08];
const far = (out) => out.detail === 'skyline' || out.detail === 'district';
/** A wall sheet seen from outside: x runs left to right from a to b, d stands out from the sheet. */
function sheet(a, b) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return { l, at: (x, y, d = 0) => [a[0] + u[0] * x - u[1] * d, y, a[1] + u[1] * x + u[0] * d] };
}
/** Glass with a darker sill band on every floor; the far levels carry the mean colour of both. */
function glazing(out, at, x0, x1, y0, y1, floors, d = -0.05) {
  if (far(out)) return panel(out, 'glass', at, x0, x1, y0, y1, glass, d);
  const pitch = (y1 - y0) / floors;
  for (let k = 0; k < floors; k++) {
    const lo = y0 + k * pitch;
    panel(out, 'glass', at, x0, x1, lo, lo + pitch / 2, spandrel, d);
    panel(out, 'glass', at, x0, x1, lo + pitch / 2, lo + pitch, vision, d);
  }
}
/** A granite strip standing out from the glass, with its two sides on the near levels. */
function rib(out, at, x0, x1, y0, y1, d0, d1, color = granite, slot = 'cladding') {
  panel(out, slot, at, x0, x1, y0, y1, color, d1);
  if (far(out)) return;
  face(out, slot, [at(x0, y0, d0), at(x0, y0, d1), at(x0, y1, d1), at(x0, y1, d0)], color);
  face(out, slot, [at(x1, y0, d1), at(x1, y0, d0), at(x1, y1, d0), at(x1, y1, d1)], color);
}
const shelf = (out, at, x0, x1, y, d0, d1, color = granite) =>
  face(out, 'cladding', [at(x0, y, d1), at(x1, y, d1), at(x1, y, d0), at(x0, y, d0)], color);
const soffit = (out, at, x0, x1, y, d0, d1, color = granite) =>
  face(out, 'cladding', [at(x0, y, d0), at(x1, y, d0), at(x1, y, d1), at(x0, y, d1)], color);
/** Head band and coping that end a wall; the slots under the coping are drawn close up only. */
function headBand(out, at, x0, x1, y0, y1, d = RIB) {
  rib(out, at, x0, x1, y0, y1, -0.05, d);
  shelf(out, at, x0, x1, y1, 0, d);
  if (out.detail !== 'closeup') return;
  soffit(out, at, x0, x1, y0, -0.05, d);
  const n = Math.max(1, Math.round((x1 - x0) / M)),
    pitch = (x1 - x0) / n;
  for (let i = 0; i < n; i++)
    panel(
      out,
      'recess',
      at,
      x0 + (i + 0.2) * pitch,
      x0 + (i + 0.8) * pitch,
      y1 - 0.62,
      y1 - 0.3,
      [0.1, 0.075, 0.07],
      d + 0.03,
    );
}
/** Narrow returns at both ends of a wall whose strips stand proud of the next one. */
function closeEnds(out, at, end, y0, y1) {
  face(
    out,
    'cladding',
    [at(-end, y0, -0.05), at(-end, y0, RIB), at(-end, y1, RIB), at(-end, y1, -0.05)],
    granite,
  );
  face(
    out,
    'cladding',
    [at(end, y0, RIB), at(end, y0, -0.05), at(end, y1, -0.05), at(end, y1, RIB)],
    granite,
  );
}
/** One of the four broad faces: ten ribbons between two piers, with one to three ribbons beyond. */
function mainFace(out, y0, y1, floors, bays) {
  const end = { lower: 14.3, middle: 11 * M, upper: 8 * M }[bays],
    { at: local } = sheet([-end, WALL], [end, WALL]),
    at = (x, y, d) => local(x + end, y, d),
    // The ribbons end under a head band where their own mass ends; the others run on.
    head = bays === 'upper' ? y1 - 2.1 : y1,
    sideHead = bays === 'lower' ? y1 : y1 - 2.1,
    pier = [7 * M - 0.25 - 3.05, 7 * M + 0.25],
    outer = { lower: 9, middle: 10, upper: 8 }[bays];
  // Far off one pane runs behind ribs and piers, whose sides are left out there.
  const full = far(out),
    split = bays === 'middle' ? 8 : outer;
  if (full) glazing(out, at, -Math.min(end, 8 * M), Math.min(end, 8 * M), y0, head, floors);
  else glazing(out, at, -5 * M, 5 * M, y0, head, floors);
  for (const s of [-1, 1]) {
    const span = (a, b) => (s < 0 ? [-b, -a] : [a, b]);
    if (!full) glazing(out, at, ...span(7 * M, split * M), y0, head, floors);
    if (full ? outer > 8 : outer > split)
      glazing(out, at, ...span(8 * M, full ? end : outer * M), y0, sideHead, floors);
    rib(out, at, ...span(outer * M - RIB, end), y0, sideHead, -0.05, RIB);
    for (let k = 8; k < outer; k++)
      rib(out, at, ...span(k * M - RIB, k * M + RIB), y0, head, -0.05, RIB);
    if (bays === 'middle') headBand(out, at, ...span(8 * M, end), sideHead, y1);
  }
  // The district level gathers the nine ribs into four with the same share of granite.
  const ribs =
    out.detail === 'district'
      ? [-3, -1, 1, 3].map((k) => [k, 0.5625])
      : [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((k) => [k, RIB]);
  for (const [k, half] of ribs) rib(out, at, k * M - half, k * M + half, y0, head, -0.05, RIB);
  if (bays === 'upper') headBand(out, at, -end, end, head, y1);
  if (full && bays !== 'lower') closeEnds(out, at, end, y0, y1);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-pier[1], -pier[0]] : pier,
      middle = (a + b) / 2;
    if (bays !== 'lower') {
      // Above the lowest setback the pier is a plain projecting strip.
      rib(out, at, a, b, y0, head, -0.05, RIB);
      rib(out, at, middle - 1.15, middle + 1.15, y0, y1, RIB, 0.95);
      continue;
    }
    // Below it the pier swells to a prow of two sloping faces that runs down to the plaza.
    const p = (y) => [at(a, y, -0.05), at(middle, y, 1.2), at(b, y, -0.05)],
      [low, high] = [p(0.32), p(y1)];
    face(out, 'cladding', [low[0], low[1], high[1], high[0]], granite);
    face(out, 'cladding', [low[1], low[2], high[2], high[1]], granite);
    tri(out, 'cladding', high, granite);
  }
}
/** Granite side of a corner mass with one window on every floor. */
function sideFace(out, from, to, y0, y1, first, pitch, width, height) {
  const { l, at } = sheet(from, to),
    middle = l / 2,
    [a, b] = [middle - width / 2, middle + width / 2];
  const centres = [];
  for (let y = first; y - height / 2 > y0 + 0.2; y -= pitch) centres.push(y);
  if (out.detail !== 'closeup') {
    const step = out.detail === 'district' ? 2 : 1;
    panel(out, 'cladding', at, 0, l, y0, y1, granite);
    for (let i = 0; i < centres.length; i += step) {
      const n = Math.min(step, centres.length - i),
        y = centres[i] - ((n - 1) * pitch) / 2;
      panel(
        out,
        'glass',
        at,
        a,
        b,
        y - (n * height) / 2,
        y + (n * height) / 2,
        glass,
        out.detail === 'district' ? 0.06 : 0.03,
      );
    }
    return;
  }
  panel(out, 'cladding', at, 0, a, y0, y1, granite);
  panel(out, 'cladding', at, b, l, y0, y1, granite);
  let top = y1;
  for (const y of centres) {
    const lo = y - height / 2,
      hi = y + height / 2,
      d = -0.22;
    panel(out, 'cladding', at, a, b, hi, top, granite);
    panel(out, 'glass', at, a, b, lo, hi, vision, d);
    shelf(out, at, a, b, lo, d, 0);
    soffit(out, at, a, b, hi, d, 0);
    face(out, 'cladding', [at(a, lo, 0), at(a, lo, d), at(a, hi, d), at(a, hi, 0)], granite);
    face(out, 'cladding', [at(b, lo, d), at(b, lo, 0), at(b, hi, 0), at(b, hi, d)], granite);
    if (width > 2.2) panel(out, 'metal', at, middle - 0.05, middle + 0.05, lo, hi, metal, d + 0.03);
    top = lo;
  }
  panel(out, 'cladding', at, a, b, y0, top, granite);
}
/** Glazed corner wall between two granite masses, with slender posts. */
function glassFace(out, from, to, y0, y1, floors) {
  const { l, at } = sheet(from, to);
  if (l < 0.05) return;
  // These walls lie in the shade of the granite masses; only the nearest level draws their floors.
  if (out.detail === 'closeup') glazing(out, at, 0, l, y0, y1, floors, 0);
  else panel(out, 'glass', at, 0, l, y0, y1, glass);
  if (far(out)) return;
  const n = Math.max(1, Math.round(l / 2.1));
  for (let i = 0; i <= n; i++) {
    const x = Math.min(l - 0.06, Math.max(0.06, (l * i) / n));
    panel(out, 'metal', at, x - 0.06, x + 0.06, y0, y1, metal, 0.03);
  }
}
/** One sloping face of the pointed glass bay that ends each lower corner mass. */
function prowFace(out, from, to, y0, y1) {
  const { l, at } = sheet(from, to),
    head = y1 - 1.5,
    post = 0.42;
  panel(out, 'cladding', at, 0, post, y0, y1, granite);
  panel(out, 'cladding', at, l - post, l, y0, y1, granite);
  panel(out, 'cladding', at, post, l - post, head, y1, granite);
  const d = out.detail === 'closeup' ? -0.12 : 0;
  glazing(out, at, post, l - post, y0, head, Math.round((head - y0) / 3.95), d);
  if (d < 0) {
    soffit(out, at, post, l - post, head, d, 0);
    face(
      out,
      'cladding',
      [at(post, y0, 0), at(post, y0, d), at(post, head, d), at(post, head, 0)],
      granite,
    );
    face(
      out,
      'cladding',
      [at(l - post, y0, d), at(l - post, y0, 0), at(l - post, head, 0), at(l - post, head, d)],
      granite,
    );
  }
  if (!far(out))
    for (const x of [post + 0.28, l / 2, l - post - 0.28])
      panel(out, 'metal', at, x - 0.045, x + 0.045, y0, head, metal, d + 0.03);
}
// Corner points of the masses: the pointed bays stand 2.35 m in front of the broad faces.
const BAY = [14.3, 16.7, 19.1],
  BOX = 19.66,
  UPPER_BOX = 18.4,
  RETURN = 20.6,
  APEX = WALL + 2.35;
const mirror = ([x, z]) => [z, x];
/** Both halves of a corner are mirrored across the diagonal; the second one runs the other way. */
function corner(out, make, points, ...rest) {
  make(out, points[0], points[1], ...rest);
  make(out, mirror(points[1]), mirror(points[0]), ...rest);
}
const tierPlan = (points) => {
  const plan = [];
  for (let k = 0; k < 4; k++)
    for (const [x, z] of [...points, ...points.toReversed().map(mirror)]) {
      const p = [
        [x, z],
        [z, -x],
        [-x, -z],
        [-z, x],
      ][k];
      if (!plan.length || Math.hypot(p[0] - plan.at(-1)[0], p[1] - plan.at(-1)[1]) > 0.001)
        plan.push(p);
    }
  return plan;
};
const lowerPlan = tierPlan([
    [BAY[0], WALL],
    [BAY[1], APEX],
    [BAY[2], WALL],
    [BAY[2], BOX],
    [BOX, BOX],
  ]),
  middlePlan = tierPlan([
    [11 * M, WALL],
    [11 * M, UPPER_BOX],
    [UPPER_BOX, UPPER_BOX],
  ]),
  upperPlan = tierPlan([
    [8 * M, WALL],
    [8 * M, UPPER_BOX],
    [UPPER_BOX, UPPER_BOX],
  ]),
  plinth = tierPlan([
    [BAY[0], WALL],
    [BAY[0], BOX],
    [BOX, BOX],
  ]);
const roofing = [0.24, 0.19, 0.175];
/** The same masses in under a thousand triangles: ribs gathered into three, windows into strips. */
function skylineShaft(out) {
  const blend = (share) => granite.map((v, i) => v + (glass[i] - v) * share);
  for (let q = 0; q < 4; q++) {
    const t = Object.assign(rotatedBuilder(out, (q * Math.PI) / 2), { detail: out.detail }),
      { at: local } = sheet([0, WALL], [1, WALL]),
      strip = (slot, a, b, y0, y1, color, d) => panel(t, slot, local, a, b, y0, y1, color, d),
      wall = (from, to, y0, y1, color, slot = 'cladding') => {
        const { l, at } = sheet(from, to);
        panel(t, slot, at, 0, l, y0, y1, color);
      },
      both = (from, to, ...rest) => {
        wall(from, to, ...rest);
        wall(mirror(to), mirror(from), ...rest);
      };
    for (const [end, y0, y1] of [
      [BAY[0], 3.6576, LOWER],
      [8 * M, LOWER, ROOF],
    ]) {
      strip('glass', -end, end, y0, y1, glass, -0.05);
      for (const x of [-2.5 * M, 0, 2.5 * M])
        strip('cladding', x - 0.75, x + 0.75, y0, y1, granite, RIB);
      for (const s of [-1, 1]) {
        const span = (a, b) => (s < 0 ? [-b, -a] : [a, b]),
          pier = span(7 * M - 3.3, 7 * M + 0.25);
        if (end === BAY[0]) {
          strip('cladding', ...span(end - 1.35, end), y0, y1, granite, RIB);
          const p = (y) => [
              local(pier[0], y, -0.05),
              local(s * 6 * M, y, 1.2),
              local(pier[1], y, -0.05),
            ],
            [low, high] = [p(0.32), p(y1)];
          face(t, 'cladding', [low[0], low[1], high[1], high[0]], granite);
          face(t, 'cladding', [low[1], low[2], high[2], high[1]], granite);
        } else {
          strip('cladding', ...pier, y0, y1, granite, 0.6);
          strip('cladding', ...span(end - 0.3, end), y0, y1, granite, RIB);
          strip('glass', ...span(end, 9.6 * M), y0, MIDDLE, glass, 0);
          strip('cladding', ...span(9.6 * M, 11 * M), y0, MIDDLE, granite, 0);
        }
      }
      if (end === BAY[0]) continue;
      strip('cladding', -end, end, y1 - 2.1, y1, granite, 0.62);
      closeEnds(t, local, end, MIDDLE, y1);
    }
    for (const [from, to] of [
      [
        [BAY[0], WALL],
        [BAY[1], APEX],
      ],
      [
        [BAY[1], APEX],
        [BAY[2], WALL],
      ],
    ])
      corner(
        t,
        (o, a, b) => {
          const { l, at } = sheet(a, b);
          panel(o, 'glass', at, 0, l * 0.7, PORTAL_ROOF, LOWER, glass);
          panel(o, 'cladding', at, l * 0.7, l, PORTAL_ROOF, LOWER, granite);
        },
        [from, to],
      );
    // The strip of windows keeps its share of the long lower side; the shorter sides take the mean colour.
    corner(
      t,
      (o, a, b) => {
        const { l, at } = sheet(a, b);
        panel(o, 'cladding', at, 0, l * 0.4, PORTAL_ROOF, LOWER, granite);
        panel(o, 'glass', at, l * 0.4, l * 0.6, PORTAL_ROOF, LOWER, glass);
        panel(o, 'cladding', at, l * 0.6, l, PORTAL_ROOF, LOWER, granite);
      },
      [
        [BAY[2], WALL],
        [BAY[2], RETURN],
      ],
    );
    wall([BAY[2], RETURN], [RETURN, BAY[2]], PORTAL_ROOF, LOWER, glass, 'glass');
    both([11 * M, WALL], [11 * M, UPPER_BOX], LOWER, MIDDLE, blend(0.45));
    both([11 * M, UPPER_BOX], [UPPER_BOX, UPPER_BOX], LOWER, MIDDLE, glass, 'glass');
    both([8 * M, WALL], [8 * M, UPPER_BOX], MIDDLE, ROOF, blend(0.32));
    both([8 * M, UPPER_BOX], [UPPER_BOX, UPPER_BOX], MIDDLE, ROOF, glass, 'glass');
  }
}
function shaft(out) {
  if (out.detail === 'skyline') skylineShaft(out);
  else nearShaft(out);
  mappedCap(out, 'recess', lowerPlan, LOWER, roofing);
  mappedCap(out, 'recess', middlePlan, MIDDLE, roofing);
  mappedCap(out, 'recess', upperPlan, ROOF, roofing);
}
function nearShaft(out) {
  for (let q = 0; q < 4; q++) {
    const t = Object.assign(rotatedBuilder(out, (q * Math.PI) / 2), { detail: out.detail });
    mainFace(t, 3.6576, LOWER, 42, 'lower');
    mainFace(t, LOWER, MIDDLE, 11, 'middle');
    mainFace(t, MIDDLE, ROOF, 4, 'upper');
    corner(
      t,
      prowFace,
      [
        [BAY[0], WALL],
        [BAY[1], APEX],
      ],
      CAPITAL,
      LOWER,
    );
    // The inner face runs down behind the capital to the roof of the portal.
    corner(
      t,
      prowFace,
      [
        [BAY[1], APEX],
        [BAY[2], WALL],
      ],
      PORTAL_ROOF,
      LOWER,
    );
    const side = (x, from, to, ...rest) =>
      corner(
        t,
        sideFace,
        [
          [x, from],
          [x, to],
        ],
        ...rest,
      );
    const box = (a, b, ...rest) => {
      corner(
        t,
        glassFace,
        [
          [a, b],
          [b, b],
        ],
        ...rest,
      );
    };
    side(BAY[2], WALL, RETURN, PORTAL_ROOF, LOWER, 165.6, 3.95, 1.93, 1.8);
    corner(
      t,
      glassFace,
      [
        [BAY[2], RETURN],
        [BAY[2], BOX],
      ],
      PORTAL_ROOF,
      LOWER,
      39,
    );
    box(BAY[2], BOX, PORTAL_ROOF, LOWER, 39);
    // The glazed corner climbs 14 m past the lower setback before it steps back.
    side(11 * M, WALL, RETURN, LOWER, MIDDLE, 208.95, 3.95, 2.5, 2.3);
    corner(
      t,
      glassFace,
      [
        [11 * M, RETURN],
        [11 * M, BOX],
      ],
      LOWER,
      183.2,
      4,
    );
    box(11 * M, BOX, LOWER, 183.2, 4);
    corner(
      t,
      glassFace,
      [
        [11 * M, RETURN],
        [11 * M, UPPER_BOX],
      ],
      183.2,
      MIDDLE,
      7,
    );
    box(11 * M, UPPER_BOX, 183.2, MIDDLE, 7);
    face(
      t,
      'metal',
      [
        [UPPER_BOX, 183.2, BOX],
        [BOX, 183.2, BOX],
        [BOX, 183.2, UPPER_BOX],
        [UPPER_BOX, 183.2, UPPER_BOX],
      ],
      metal,
    );
    for (const p of [
      [
        [11 * M, BOX],
        [UPPER_BOX, BOX],
        [UPPER_BOX, UPPER_BOX],
        [11 * M, UPPER_BOX],
      ],
      [
        [UPPER_BOX, UPPER_BOX],
        [BOX, UPPER_BOX],
        [BOX, 11 * M],
        [UPPER_BOX, 11 * M],
      ],
    ])
      face(
        t,
        'metal',
        p.map(([x, z]) => [x, 183.2, z]),
        metal,
      );
    side(8 * M, WALL, UPPER_BOX, MIDDLE, ROOF, 225.8, 4.45, 2.9, 3.1);
    box(8 * M, UPPER_BOX, MIDDLE, ROOF, 4);
    if (far(out)) continue;
    for (const [a, b, y] of [
      [[BAY[0], WALL], [BAY[1], APEX], LOWER],
      [[BAY[1], APEX], [BAY[2], WALL], LOWER],
      [[BAY[2], WALL], [BAY[2], RETURN], LOWER],
      [[11 * M, WALL], [11 * M, RETURN], MIDDLE],
      [[8 * M, WALL], [8 * M, UPPER_BOX], ROOF],
    ])
      corner(
        t,
        (o, from, to) => {
          const { l, at } = sheet(from, to);
          rib(o, at, -0.1, l + 0.1, y - 0.3, y + 0.25, -0.3, 0.22);
          shelf(o, at, -0.1, l + 0.1, y + 0.25, -0.3, 0.22);
          soffit(o, at, -0.1, l + 0.1, y - 0.3, 0, 0.22);
          face(
            o,
            'cladding',
            [
              at(l + 0.1, y - 0.3, -0.3),
              at(-0.1, y - 0.3, -0.3),
              at(-0.1, y + 0.25, -0.3),
              at(l + 0.1, y + 0.25, -0.3),
            ],
            granite,
          );
        },
        [a, b],
      );
  }
  mappedSolid(out, 'recess', rect(-9, -9, 9, 9), ROOF, 240, [0.12, 0.12, 0.115]);
}
/** Half width of the crown's broad sides and half width of their level edge, by height (laser survey). */
const cageRings = [
  [236.6, 25.2, 11.3],
  [236.6, 23.8, 9.9],
  [243, 22.9, 9.3],
  [243, 21, 7.8],
  [254.6, 17.7, 5.7],
  [254.6, 15.9, 4.5],
  [274.5, 9.2, 1.1],
  [274.5, 7.4, 0.9],
  [285.4, 5, 0.5],
];
function cagePlan(y, upper = true) {
  let i = 1;
  while (i < cageRings.length - 1 && (upper ? cageRings[i][0] <= y : cageRings[i][0] < y)) i++;
  const [p, q] = [cageRings[i - 1], cageRings[i]],
    t = q[0] === p[0] ? (upper ? 1 : 0) : Math.min(1, Math.max(0, (y - p[0]) / (q[0] - p[0]))),
    a = p[1] + (q[1] - p[1]) * t,
    w = p[2] + (q[2] - p[2]) * t;
  return [
    [-w, a],
    [w, a],
    [a, w],
    [a, -w],
    [w, -a],
    [-w, -a],
    [-a, -w],
    [-a, w],
  ];
}
const rouge = [0.33, 0.215, 0.2];
/** A level edge of the cage: round tube close up, flat two-sided ribbon with the same share of sky farther off. */
function cageEdge(out, slot, a, b, y, half, color) {
  if (out.detail === 'closeup')
    return tube(out, slot, [a[0], y, a[1]], [b[0], y, b[1]], half, color, 4);
  const p = [
    [a[0], y - half, a[1]],
    [b[0], y - half, b[1]],
    [b[0], y + half, b[1]],
    [a[0], y + half, a[1]],
  ];
  face(out, slot, p, color);
  // The farthest level has no triangles left for the inner side of the cage.
  if (out.detail !== 'skyline') face(out, slot, p.toReversed(), color);
}
function crown(out) {
  const detail = out.detail,
    levels = [236.6, 243, 254.6, 274.5, 285.4],
    ring = (plan, visit) => {
      for (const [i, p] of plan.entries()) visit(p, plan[(i + 1) % plan.length]);
    };
  // Close rows of painted aluminium tubes: 0.71 m apart, a third of the face.
  const pitch = { closeup: 0.71, street: 1.42, district: 2.84, skyline: 5.7 }[detail],
    share = detail === 'skyline' ? 0.25 : 0.19;
  for (let k = 1; k < levels.length; k++) {
    const [lo, hi] = [levels[k - 1], levels[k]],
      n = Math.max(1, Math.round((hi - lo) / pitch));
    for (let i = detail === 'closeup' ? 1 : 0.5; i < n; i++) {
      const y = lo + ((hi - lo) * i) / n;
      ring(cagePlan(y), (a, b) => cageEdge(out, 'metal', a, b, y, ((hi - lo) / n) * share, rouge));
    }
  }
  // Pairs of gilded tubes mark each step of the cage.
  for (const y of levels)
    ring(cagePlan(y, false), (a, b) => {
      if (detail === 'closeup' || detail === 'street')
        for (const lift of [0.05, 0.75]) cageEdge(out, 'gold', a, b, y + lift, 0.2, gold);
      else cageEdge(out, 'gold', a, b, y + 0.4, 0.4, gold);
    });
  // Inclined legs behind the tubes, braced close up, with the ledge at every step.
  for (let k = 1; k < levels.length; k++) {
    const lower = cagePlan(levels[k - 1]),
      upper = cagePlan(levels[k], false),
      [y0, y1] = [levels[k - 1], levels[k]];
    for (let i = 0; i < 8; i++) {
      if (detail === 'skyline') break;
      const j = (i + 1) % 8,
        p = (q, y) => [q[0] * 0.985, y, q[1] * 0.985];
      beam(out, 'metal', p(lower[i], y0), p(upper[i], y1), 0.3, 0.34, rouge);
      if (detail !== 'closeup') continue;
      const middle = (a, b) => a.map((v, n) => (v + b[n]) / 2);
      beam(
        out,
        'metal',
        p(middle(lower[i], lower[j]), y0),
        p(middle(upper[i], upper[j]), y1),
        0.22,
        0.26,
        rouge,
      );
      for (const [a, b] of [
        [lower[i], upper[j]],
        [lower[j], upper[i]],
      ])
        beam(out, 'metal', p(a, y0), p(b, y1), 0.14, 0.18, rouge);
    }
    if (k > 1 && !far(out)) {
      const outer = cagePlan(y0, false),
        inner = cagePlan(y0);
      for (let i = 0; i < 8; i++)
        beam(
          out,
          'metal',
          [outer[i][0], y0 + 0.4, outer[i][1]],
          [inner[i][0], y0 + 0.4, inner[i][1]],
          0.24,
          0.28,
          rouge,
        );
    }
  }
  // The ring beam rests on the eight capitals of the main piers, clear of the parapet.
  const base = cagePlan(236.6, false).map((p) => p.map((v) => v * 0.985));
  ring(base, (a, b) => {
    if (detail === 'skyline') return cageEdge(out, 'metal', a, b, 235.1, 0.6, rouge);
    beam(out, 'metal', [a[0], 235.1, a[1]], [b[0], 235.1, b[1]], 0.6, 1.2, rouge);
  });
  for (let q = 0; detail !== 'skyline' && q < 4; q++) {
    const t = Object.assign(rotatedBuilder(out, (q * Math.PI) / 2), { detail });
    for (const x of [-6 * M, 6 * M])
      loft(
        t,
        'cladding',
        [
          rect(x - 1.15, WALL - 1.1, x + 1.15, WALL + 0.95).map(([a, b]) => [a, ROOF, b]),
          rect(x - 1.6, WALL - 1.3, x + 1.6, WALL + 1.25).map(([a, b]) => [a, 234.5, b]),
        ],
        granite,
      );
    if (detail !== 'closeup') continue;
    for (let i = 0; i < 6; i++) {
      const [a, b] = [-7.5 + i * 2.5, -5 + i * 2.5];
      beam(t, 'metal', [i % 2 ? a : b, ROOF, 21], [i % 2 ? b : a, 234.6, 24.4], 0.26, 0.3, rouge);
    }
  }
  if (detail === 'closeup') {
    // Lattice mast that carries the obelisk.
    for (let y = 240; y < 284; y += 4)
      for (let i = 0; i < 4; i++) {
        const c = [
            [-1.5, -1.5],
            [1.5, -1.5],
            [1.5, 1.5],
            [-1.5, 1.5],
          ],
          [a, b] = [c[i], c[(i + 1) % 4]],
          top = Math.min(285.4, y + 4);
        beam(out, 'metal', [a[0], y, a[1]], [a[0], top, a[1]], 0.2, 0.2, rouge);
        beam(out, 'metal', [a[0], y, a[1]], [b[0], top, b[1]], 0.12, 0.12, rouge);
      }
  }
  obelisk(out);
}
/** The shaft turns by 45 degrees twice on its way up; the turned facets and the tip are gilded. */
function obelisk(out) {
  const pale = [0.6, 0.575, 0.55],
    diamond = (r, y) => [
      [0, y, r],
      [r, y, 0],
      [0, y, -r],
      [-r, y, 0],
    ],
    square = (r, y) => [
      [-r, y, r],
      [r, y, r],
      [r, y, -r],
      [-r, y, -r],
    ],
    prism = (a, b) => loft(out, 'metal', [a, b], pale, { cap: false });
  loft(out, 'metal', [diamond(3, 285.4), diamond(2.7, 289)], pale);
  const twist = (a, b, first) => {
    // first: 1 when corner i of the upper ring lies before corner i of the lower one.
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      if (first) {
        tri(out, 'gold', [a[i], b[j], b[i]], gold);
        tri(out, 'metal', [a[i], a[j], b[j]], pale);
      } else {
        tri(out, 'metal', [a[i], a[j], b[i]], pale);
        tri(out, 'gold', [a[j], b[j], b[i]], gold);
      }
    }
  };
  twist(diamond(2.7, 289), square(1.62, 291.4), true);
  prism(square(1.62, 291.4), square(1.42, 294.5));
  twist(square(1.42, 294.5), diamond(1.45, 296.4), false);
  prism(diamond(1.45, 296.4), diamond(1.4, 308.3));
  loft(out, 'gold', [diamond(1.4, 308.3), diamond(0.055, 311.8)], gold);
}
const DOOR = 18.4 * Math.SQRT2 - 0.9,
  SPRING = 6.6,
  PYLON = [5.2, 9.2];
/** Deep arch between two pylons on the diagonal of the plan; the pointed bays above rest on their capitals. */
function portal(out, angle, ground = 0.32) {
  const t = Object.assign(rotatedBuilder(out, angle, [0, ground, 0]), { detail: out.detail }),
    front = PORTAL_FRONT,
    distant = far(out),
    // The far levels keep one middle arch; the near ones step back in five layers.
    layers = distant ? 1 : 5,
    segments = { closeup: 16, street: 6, district: 4, skyline: 3 }[out.detail],
    plain = out.detail === 'skyline',
    inner = plain ? PYLON[0] : distant ? 3.9 : 2.95,
    rise = 2.6,
    wide = (PYLON[0] - inner) / layers,
    high = distant ? 0 : 0.55,
    point = (r, ry, i, d) => [
      r * Math.cos((i * Math.PI) / segments),
      SPRING + ry * Math.sin((i * Math.PI) / segments),
      d,
    ],
    roof = 13,
    // Without a threshold block the farthest level lets the walls run down to the footing.
    floor = plain ? footing - ground : 0;
  const wall = distant ? granite.map((v) => v * 0.94) : granite;
  if (out.detail !== 'skyline')
    box(t, 'stone', [-PYLON[1], footing - ground, 24], [PYLON[1], 0, front + 0.35], granite);
  for (let j = 0; j < layers; j++) {
    const r0 = inner + j * wide,
      r1 = r0 + wide,
      ry0 = rise + j * high,
      ry1 = plain ? rise : distant ? rise + 0.6 : ry0 + high,
      d0 = DOOR + (j * (front - DOOR)) / layers,
      d1 = DOOR + ((j + 1) * (front - DOOR)) / layers,
      shade = granite.map((v) => v * 0.9);
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-r1, -r0] : [r0, r1];
      if (!plain)
        face(
          t,
          'cladding',
          [
            [a, 0, d1],
            [b, 0, d1],
            [b, SPRING, d1],
            [a, SPRING, d1],
          ],
          granite,
        );
      const e = s * r0,
        [p, q] = s < 0 ? [d1, d0] : [d0, d1];
      face(
        t,
        'cladding',
        [
          [e, floor, p],
          [e, floor, q],
          [e, SPRING, q],
          [e, SPRING, p],
        ],
        shade,
      );
    }
    for (let i = 0; i < segments; i++) {
      if (!plain)
        face(
          t,
          'cladding',
          [
            point(r0, ry0, i, d1),
            point(r1, ry1, i, d1),
            point(r1, ry1, i + 1, d1),
            point(r0, ry0, i + 1, d1),
          ],
          granite,
        );
      face(
        t,
        'cladding',
        [
          point(r0, ry0, i, d0),
          point(r0, ry0, i, d1),
          point(r0, ry0, i + 1, d1),
          point(r0, ry0, i + 1, d0),
        ],
        shade,
      );
    }
  }
  const outerRise = plain ? rise : distant ? rise + 0.6 : rise + 5 * high;
  for (let i = 0; i < segments; i++) {
    const a = point(PYLON[0], outerRise, i, front),
      b = point(PYLON[0], outerRise, i + 1, front);
    face(t, 'cladding', [b, a, [a[0], roof, front], [b[0], roof, front]], wall);
    tri(
      t,
      'clear_glass',
      [[0, SPRING, DOOR], point(inner, rise, i, DOOR), point(inner, rise, i + 1, DOOR)],
      glass,
    );
  }
  face(
    t,
    'clear_glass',
    [
      [-inner, floor, DOOR],
      [inner, floor, DOOR],
      [inner, SPRING, DOOR],
      [-inner, SPRING, DOOR],
    ],
    glass,
  );
  const top = (plain ? CAPITAL : 18.4) - ground;
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-PYLON[1], -PYLON[0]] : PYLON;
    if (distant) {
      face(
        t,
        'cladding',
        [
          [a, floor, front],
          [b, floor, front],
          [b, top, front],
          [a, top, front],
        ],
        granite,
      );
      face(
        t,
        'cladding',
        [
          [b, s < 0 ? roof : floor, front],
          [b, s < 0 ? roof : floor, 25],
          [b, top, 25],
          [b, top, front],
        ],
        granite,
      );
      face(
        t,
        'cladding',
        [
          [a, s < 0 ? floor : roof, 25],
          [a, s < 0 ? floor : roof, front],
          [a, top, front],
          [a, top, 25],
        ],
        granite,
      );
    } else box(t, 'cladding', [a, 0, 25], [b, top, front], granite);
    if (plain) {
      face(
        t,
        'cladding',
        [
          [a, top, front],
          [b, top, front],
          [b, top, 25],
          [a, top, 25],
        ],
        granite,
      );
      continue;
    }
    const rings = [[0, top], [1.7, top + 2.3], ...(distant ? [] : [[1.7, top + 2.8]])].map(
      ([w, y]) => rect(a - w, 25 - 0.5 * w, b + w, front + w).map(([x, z]) => [x, y, z]),
    );
    loft(t, 'cladding', rings, granite, { cap: false });
    const c = rings.at(-1);
    face(t, 'cladding', [c[0], c[1], c[2], c[3]], granite);
  }
  face(
    t,
    'recess',
    [
      [-PYLON[0], roof, front],
      [PYLON[0], roof, front],
      [PYLON[0], roof, 24],
      [-PYLON[0], roof, 24],
    ],
    roofing,
  );
  if (distant) return;
  for (let y = 0; y <= 9; y += 1.45) {
    const w = y > SPRING ? inner * Math.sqrt(Math.max(0, 1 - ((y - SPRING) / rise) ** 2)) : inner;
    beam(t, 'gold', [-w, y, DOOR + 0.06], [w, y, DOOR + 0.06], 0.065, 0.07, gold);
  }
  for (const x of [-inner, -1.46, 0, 1.46, inner])
    beam(
      t,
      'gold',
      [x, 0, DOOR + 0.07],
      [x, Math.abs(x) === inner ? SPRING : 8.8, DOOR + 0.07],
      0.075,
      0.09,
      gold,
    );
  for (const x of [-2.14, -0.71, 0.71, 2.14]) {
    box(t, 'gold', [x - 0.67, 0, DOOR + 0.12], [x + 0.67, 0.2, DOOR + 0.2], gold);
    if (out.detail === 'closeup')
      tube(t, 'gold', [x + 0.5, 0.8, DOOR + 0.3], [x + 0.5, 1.5, DOOR + 0.3], 0.027, gold, 4);
  }
  // Short posts under a coping form the open crest between the pylons.
  for (let x = -4.6; x < 4.7; x += out.detail === 'closeup' ? 1.3 : 2.6)
    box(t, 'cladding', [x - 0.3, roof, front - 0.75], [x + 0.3, 14.1, front], granite);
  box(t, 'cladding', [-PYLON[0], 14.1, front - 0.85], [PYLON[0], 14.55, front + 0.12], granite);
  if (out.detail !== 'closeup') return;
  const mortar = [0.28, 0.19, 0.17],
    outer = PYLON[0];
  for (let row = 1; row * 0.85 < top; row++) {
    const y = row * 0.85,
      opening =
        y < SPRING
          ? outer
          : y < SPRING + outerRise
            ? outer * Math.sqrt(1 - ((y - SPRING) / outerRise) ** 2) + 0.05
            : y < roof
              ? 0
              : outer;
    for (const [a, b] of [
      [-PYLON[1], -opening],
      [opening, PYLON[1]],
    ]) {
      const d = front + 0.03;
      face(
        t,
        'recess',
        [
          [a, y, d],
          [b, y, d],
          [b, y + 0.02, d],
          [a, y + 0.02, d],
        ],
        mortar,
      );
      for (let x = a + (row % 2 ? 0.65 : 1.3); x < b - 0.2; x += 1.3)
        face(
          t,
          'recess',
          [
            [x, y - 0.83, d],
            [x + 0.018, y - 0.83, d],
            [x + 0.018, y, d],
            [x, y, d],
          ],
          mortar,
        );
    }
    for (const s of [-1, 1]) {
      const x = s * (PYLON[1] + 0.03),
        [p, q] = s < 0 ? [25, front] : [front, 25];
      face(
        t,
        'recess',
        [
          [x, y, p],
          [x, y, q],
          [x, y + 0.02, q],
          [x, y + 0.02, p],
        ],
        mortar,
      );
    }
  }
}
function base(out, m) {
  if (out.detail === 'district') return farBase(out, m, false);
  const ground = 0.32;
  mappedSolid(out, 'stone', plinth, footing, ground, granite);
  // Lobby glass stands behind the piers below the lowest ribs.
  for (let q = 0; q < 4; q++) {
    const t = Object.assign(rotatedBuilder(out, (q * Math.PI) / 2), { detail: out.detail }),
      { l, at } = sheet([-BAY[0], WALL], [BAY[0], WALL]);
    grid(
      t,
      [at(0, ground, -0.1), at(l, ground, -0.1), at(l, 3.6576, -0.1), at(0, 3.6576, -0.1)],
      glass,
      1.45,
      1.7,
      0.055,
      metal,
    );
    soffit(t, at, 0, l, 3.6576, -0.1, RIB);
  }
  // Four corner triumphal portals face the street grid, independently checked against three mapped entrances.
  for (const angle of [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4])
    portal(out, angle, ground);
  const wing = clockwise(m.geometry.wingOutline.slice(0, -1));
  mappedSolid(out, 'foundation', wing, wingFooting, wingFloor, [0.33, 0.3, 0.28]);
  const es = edges(wing);
  for (const e of es) {
    if (e.l < 1) continue;
    const { l, at } = e;
    // The mirrored north gallery is preserved as glass rather than projected proposed restaurants.
    panel(out, 'recess', at, 0, l, wingFloor, wingRoof - 0.4, [0.065, 0.066, 0.065], -0.12);
    grid(
      out,
      [at(0, wingFloor), at(l, wingFloor), at(l, wingRoof - 0.4), at(0, wingRoof - 0.4)],
      [0.095, 0.13, 0.135],
      out.detail === 'district' ? 12 : out.detail === 'street' ? 4.5 : 1.5,
      out.detail === 'district' ? 11.3 : 3.8,
      0.075,
      metal,
    );
    rib(out, at, 0, l, wingRoof - 0.4, wingRoof, -0.1, 0.17);
    soffit(out, at, 0, l, wingRoof - 0.4, 0, 0.17);
    shelf(out, at, 0, l, wingRoof, 0, 0.17);
    for (let y = wingFloor + 3.8; y < wingRoof - 1; y += 3.8) {
      rib(out, at, 0, l, y - 0.1, y + 0.1, -0.1, 0.12);
      soffit(out, at, 0, l, y - 0.1, 0, 0.12);
      shelf(out, at, 0, l, y + 0.1, 0, 0.12);
    }
  }
  mappedCap(out, 'recess', wing, wingRoof, [0.18, 0.185, 0.18]);
  for (const e of es)
    for (
      let x = 0.5;
      out.detail !== 'district' && x < e.l;
      x += out.detail === 'closeup' ? 6 : 12
    ) {
      const { at } = e;
      tube(out, 'metal', at(x, wingRoof, 0.02), at(x, wingRoof + 1.05, 0.02), 0.027, metal, 4);
    }
  for (const { l, at } of es)
    tube(out, 'metal', at(0, wingRoof + 1.05, 0.02), at(l, wingRoof + 1.05, 0.02), 0.035, metal, 4);
  // Bounded entrance walks, stair treads and planters; the larger public street parks remain map terrain.
  for (let k = 0; k < 4; k++) {
    const target = Object.assign(rotatedBuilder(out, Math.PI / 4 + (k * Math.PI) / 2), {
      detail: out.detail,
    });
    const north = k === northPortal,
      foot = north ? footing : -1.4,
      bed = [32.4, 38.6],
      lamp = north ? 32.4 : 35;
    if (north) northTerrace(target);
    else {
      box(target, 'stone', [-5.5, foot, PORTAL_FRONT + 0.35], [5.5, 0.32, 39], [0.4, 0.34, 0.31]);
      for (let j = 0; j < 4; j += out.detail === 'closeup' ? 1 : 2)
        box(
          target,
          'stone',
          [-5.5, foot, 39 + j * 0.4],
          [5.5, 0.32 - j * 0.07, 39 + (j + 1) * 0.4],
          [0.4, 0.34, 0.31],
        );
    }
    // The north terrace has room for the parapet and the lamps only.
    for (const x of north ? [] : [-6.7, 6.7]) {
      box(target, 'cladding', [x - 1.05, foot, bed[0]], [x + 1.05, 0.8, bed[1]], granite);
      box(
        target,
        'recess',
        [x - 0.9, 0.8, bed[0] + 0.2],
        [x + 0.9, 0.83, bed[1] - 0.2],
        [0.11, 0.1, 0.08],
      );
      for (let j = 0; out.detail === 'closeup' && j < 4; j++)
        sphere(
          target,
          'foliage',
          [x, 1.15, bed[0] + 0.8 + j * 1.5],
          [0.78, 0.52, 0.8],
          [0.16, 0.24, 0.105],
          8,
          4,
        );
    }
    for (const x of [-5.7, 5.7]) {
      beam(target, 'metal', [x, 0, lamp], [x, 3.65, lamp], 0.075, 0.075, [0.12, 0.13, 0.115]);
      loft(
        target,
        'metal',
        [
          rect(x - 0.09, lamp - 0.09, x + 0.09, lamp + 0.09).map(([a, b]) => [a, 3.65, b]),
          rect(x - 0.4, lamp - 0.4, x + 0.4, lamp + 0.4).map(([a, b]) => [a, 3.95, b]),
        ],
        [0.18, 0.18, 0.16],
      );
    }
  }
}
// North Avenue lies one storey below the north portal: a walled terrace with a flight of steps down at each end.
function northTerrace(target) {
  const paving = [0.4, 0.34, 0.31],
    steps = target.detail === 'closeup' ? 22 : 5,
    drop = 3.62 / steps,
    tread = 7.04 / steps;
  box(target, 'stone', [-12.9, footing, PORTAL_FRONT + 0.35], [12.9, 0.32, 33.2], paving);
  if (target.detail !== 'skyline')
    for (const x of [-12.9, PYLON[1]])
      box(
        target,
        'stone',
        [x, footing, 26.38],
        [x + 12.9 - PYLON[1], 0.32, PORTAL_FRONT + 0.35],
        paving,
      );
  if (target.detail === 'skyline' || target.detail === 'district') return;
  // Metal railing on the terrace edge; garage gate and two service doors in the wall toward the street.
  for (const y of [0.87, 1.42])
    beam(target, 'metal', [-12.8, y, 33.05], [12.8, y, 33.05], 0.05, 0.05, metal);
  for (let x = -12.8; x < 12.9; x += target.detail === 'closeup' ? 1.6 : 3.2)
    beam(target, 'metal', [x, 0.32, 33.05], [x, 1.42, 33.05], 0.05, 0.05, metal);
  for (const [a, b, top] of [
    [-4.2, 4.2, -0.9],
    [-11.4, -8.9, -1.3],
    [8.9, 11.4, -1.3],
  ])
    face(
      target,
      'recess',
      [
        [a, footing, 33.23],
        [b, footing, 33.23],
        [b, top, 33.23],
        [a, top, 33.23],
      ],
      [0.05, 0.045, 0.045],
    );
  for (const side of [-1, 1]) {
    const at = (x) => side * (12.9 + x);
    for (let i = 0; i < steps; i++) {
      const [a, b] = [at(i * tread), at((i + 1) * tread)].sort((p, q) => p - q);
      box(target, 'stone', [a, footing, 28.3], [b, 0.32 - (i + 1) * drop, 31.3], paving);
    }
    for (let z = 28.4; target.detail === 'closeup' && z < 32; z += 2.8)
      tube(target, 'metal', [at(0), 1.27, z], [at(7.04), -2.35, z], 0.035, metal, 4);
  }
}
function buildAtlanta(out, m) {
  if (out.detail === 'skyline') farBase(out, m, true);
  else base(out, m);
  shaft(out);
  crown(out);
}

function grid(out, points, color, bay, course, width, tint) {
  face(out, 'glass', points, color);
  const [a, b, , d] = points,
    len = Math.hypot(...b.map((v, i) => v - a[i])),
    height = d[1] - a[1],
    u = b.map((v, i) => (v - a[i]) / len),
    n = [-u[2], 0, u[0]];
  const at = (x, y) => a.map((v, i) => v + u[i] * x + (i === 1 ? y : 0) + n[i] * 0.008);
  for (let x = bay; x < len - 0.01; x += bay)
    face(out, 'metal', [at(x, 0), at(x + width, 0), at(x + width, height), at(x, height)], tint);
  for (let y = course; y < height - 0.01; y += course)
    face(out, 'metal', [at(0, y), at(len, y), at(len, y + width), at(0, y + width)], tint);
}
function farBase(out, m, distant) {
  mappedCap(out, 'stone', plinth, 0.32, granite);
  for (let q = 0; q < 4; q++) {
    const t = Object.assign(rotatedBuilder(out, (q * Math.PI) / 2), { detail: out.detail }),
      { l, at } = sheet([-BAY[0], WALL], [BAY[0], WALL]);
    panel(t, 'glass', at, 0, l, footing, 3.6576, glass, -0.05);
  }
  for (const angle of [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4])
    portal(out, angle, 0.32);
  const w = clockwise(m.geometry.wingOutline.slice(0, -1));
  mappedSolid(out, 'glass', w, distant ? wingFooting : wingFloor, wingRoof, glass);
  northTerrace(
    Object.assign(rotatedBuilder(out, Math.PI / 4 + (northPortal * Math.PI) / 2), {
      detail: out.detail,
    }),
  );
  if (distant) return;
  mappedSolid(out, 'stone', w, wingFooting, wingFloor, [0.33, 0.3, 0.28]);
  for (const { l, at } of edges(w))
    for (const y of [wingFloor + 3.8, wingFloor + 7.6, wingRoof - 0.2])
      panel(out, 'stone', at, 0, l, y - 0.1, y + 0.1, granite, 0.015);
}
function build(out, detail, m) {
  m ??= JSON.parse(
    readFileSync(resolve(structureSourcePath('bank_of_america_plaza'), 'map-frame.json'), 'utf8'),
  );
  const target = { detail };
  for (const method of ['addTriangle', 'addQuad', 'addConvexPolygon'])
    target[method] = (slot, ref, points, normal, uv, color) => {
      slot = ['stone', 'cladding', 'foundation', 'foliage'].includes(slot)
        ? 'stone'
        : slot === 'recess'
          ? 'metal'
          : slot === 'clear_glass'
            ? 'glass'
            : slot;
      return out[method](slot, ref, points, normal, uv, color);
    };
  buildAtlanta(target, m);
}
export const buildAtlantaReviewedMaster = (out, m) => build(out, 'closeup', m);
export const buildAtlantaSkyline = (out) => build(out, 'skyline');
export const buildAtlantaDistrict = (out) => build(out, 'district');
export const buildAtlantaStreet = (out) => build(out, 'street');
export const buildAtlantaCloseup = (out) => build(out, 'closeup');
