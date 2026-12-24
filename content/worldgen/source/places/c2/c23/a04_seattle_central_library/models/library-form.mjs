/**
 * Seattle Central Library (OMA with LMN, 2004): five shifted platforms (staff, meeting, books
 * spiral, headquarters) and the in-between spaces (living room, mixing chamber, reading room)
 * wrapped in one faceted skin of glass under a diamond steel grid. Each skin plane spans
 * between two platform edges, so the model is a loft of plan sections, one per platform edge,
 * on the mapped block in footprint.json: +X runs along Fifth Avenue from Spring Street to
 * Madison Street, +Z faces Fourth Avenue, y = 0 is the Fourth Avenue sidewalk.
 */

import { readFileSync } from 'node:fs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  abox,
  extrude,
  facade,
  fbox,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const col = {
  steel: rgb('d6dad9'),
  frame: rgb('e4e6e3'),
  frosted: rgb('b9c4c9'),
  clear: rgb('6d8797'),
  under: rgb('51677a'),
  books: rgb('7f97a4'),
  storefront: rgb('5b7280'),
  mullion: rgb('c4c9ca'),
  panel: rgb('a9afb1'),
  penthouse: rgb('b2b6b4'),
  concrete: rgb('aeaba3'),
  portal: rgb('e2e2dc'),
  paving: rgb('a7a49c'),
  door: rgb('3a4248'),
};
export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.45, metallic: 0.4 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.12, metallic: 0.35 },
  panel: { slot: 'roof', graph: 'metal_painted', roughness: 0.6, metallic: 0.3 },
  penthouse: { slot: 'wall', graph: 'metal_standing_seam', roughness: 0.55, metallic: 0.3 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.85, metallic: 0 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.4, metallic: 0.2 },
};

const REF = 'palette:#ffffff';
const UV3 = [
  [0, 0],
  [1, 0],
  [1, 1],
];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul3 = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross3 = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a) => mul3(a, 1 / (Math.hypot(a[0], a[1], a[2]) || 1));

/** Newell normal: counterclockwise seen from the side it points to. */
function newell(poly) {
  const n = [0, 0, 0];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i],
      b = poly[(i + 1) % poly.length];
    n[0] += (a[1] - b[1]) * (a[2] + b[2]);
    n[1] += (a[2] - b[2]) * (a[0] + b[0]);
    n[2] += (a[0] - b[0]) * (a[1] + b[1]);
  }
  return n;
}

function dedupe(poly) {
  const out = [];
  for (const p of poly) if (!out.length || Math.hypot(...sub3(p, out.at(-1))) > 1e-4) out.push(p);
  while (out.length > 1 && Math.hypot(...sub3(out[0], out.at(-1))) < 1e-4) out.pop();
  return out;
}

/** Fan a convex planar polygon facing `n`, dropping slivers that collapse in Float32. */
function polyFan(out, slot, poly, color, n) {
  const p = dedupe(poly);
  if (p.length < 3) return;
  const normal = unit(n ?? newell(p));
  for (let i = 1; i + 1 < p.length; i++) {
    const t = [p[0], p[i], p[i + 1]].map((q) => q.map(Math.fround));
    if (Math.hypot(...cross3(sub3(t[1], t[0]), sub3(t[2], t[0]))) < 2e-5) continue;
    out.addTriangle(slot, REF, t, normal, UV3, color);
  }
}

/** Keep the part of a convex polygon where (f(p) - c) * sign >= 0 (f linear). */
function clip(poly, f, c, sign) {
  const result = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i],
      b = poly[(i + 1) % poly.length];
    const da = (f(a) - c) * sign,
      db = (f(b) - c) * sign;
    if (da >= 0) result.push(a);
    if ((da > 0 && db < 0) || (da < 0 && db > 0))
      result.push(add3(a, mul3(sub3(b, a), da / (da - db))));
  }
  return result;
}
const band = (poly, f, lo, hi) => clip(clip(poly, f, lo, 1), f, hi, -1);

// The OSM gate points set the two approach axes. The Fourth door is under the
// cantilever at the existing storefront; the Fifth door joins the raised sidewalk.
const fourthDoor = { x: 6.243, width: 4.8, sill: 0.05, head: 3.6 };
const fifthDoor = { x: 33.122, width: 6.8, sill: 9.45, head: 12.4 };

function withoutDoor(poly, door) {
  if (!door) return [poly];
  const x = (p) => p[0];
  const y = (p) => p[1];
  const lo = door.x - door.width / 2;
  const hi = door.x + door.width / 2;
  const central = band(poly, x, lo, hi);
  return [
    clip(poly, x, lo, -1),
    clip(poly, x, hi, 1),
    clip(central, y, door.sill, -1),
    clip(central, y, door.head, 1),
  ];
}

// The steel grid: diamonds 4 ft wide and 7 ft tall (1.22 m by 2.13 m), the 7 ft diagonal up the
// slope of each plane. Each diagonal line is one strip across the whole face.
const DIAMOND_W = 1.22,
  DIAMOND_H = 2.13,
  MEMBER = 0.2,
  DEPTH = 0.2,
  EDGE = 0.34;

/** A grid member: the strip's face `depth` proud of the glass, with its two long sides. */
function member(out, strip, n, depth, color, planar = false) {
  const P = dedupe(strip);
  if (P.length < 3) return;
  const lift = (q) => add3(q, mul3(n, depth));
  polyFan(out, 'steel', P.map(lift), color, n);
  if (planar) return;
  for (let i = 0; i < P.length; i++) {
    const a = P[i],
      b = P[(i + 1) % P.length];
    if (Math.hypot(...sub3(b, a)) < 0.6) continue;
    polyFan(out, 'steel', [a, b, lift(b), lift(a)], color, cross3(sub3(b, a), n));
  }
}

/**
 * One skin plane: a single glass face, its diagonal grid members (one per line across the
 * face) and a frame at the folds. `scale` enlarges the diamond (the living-room wall's grid).
 */
function skinFace(out, poly, fill, { slot = 'glass', scale = 1, proxy, door } = {}) {
  const P = dedupe(poly);
  if (P.length < 3) return;
  const raw = newell(P);
  if (Math.hypot(...raw) < 0.05) return;
  const n = unit(raw);
  for (const piece of withoutDoor(P, door)) polyFan(out, slot, piece, fill, n);
  const v = Math.abs(n[1]) > 0.995 ? [1, 0, 0] : unit(sub3([0, 1, 0], mul3(n, n[1])));
  const u = cross3(v, n);
  const w = DIAMOND_W * scale,
    h = DIAMOND_H * scale;
  const half = ((proxy?.member ?? MEMBER) / 2) * 2 * Math.hypot(1 / w, 1 / h);
  for (const sign of Math.hypot(...raw) / 2 >= (proxy?.minimumGridArea ?? 0) ? [1, -1] : []) {
    const f = (p) => (2 * dot3(u, p)) / w + (sign * 2 * dot3(v, p)) / h;
    const values = P.map(f);
    const lo = Math.min(...values),
      hi = Math.max(...values);
    // At runtime distances, two thin color planes represent the steel without
    // coincident intersections. Keep their depth below the original folded trim.
    const depth = proxy ? (sign === 1 ? 0.08 : 0.15) : DEPTH;
    for (let k = 2 * Math.ceil((lo - half - 1) / 2) + 1; k <= hi + half; k += 2) {
      const strip = band(P, f, k - half, k + half);
      for (const piece of withoutDoor(strip, door))
        member(out, piece, n, depth, col.steel, !!proxy);
    }
  }
  for (let i = 0; i < P.length; i++) {
    const a = P[i],
      b = P[(i + 1) % P.length];
    if (Math.hypot(...sub3(b, a)) < (proxy?.frameMinLength ?? 0.5)) continue;
    const inward = unit(cross3(n, sub3(b, a)));
    const strip = clip(P, (p) => dot3(inward, sub3(p, a)), proxy?.edge ?? EDGE, -1);
    for (const piece of withoutDoor(strip, door))
      member(out, piece, n, DEPTH + 0.04, col.frame, !!proxy);
  }
}

/** Fourth Avenue and Madison Street storefront: tall mullions, two transoms, a sill. */
function storefront(out, poly, proxy, door) {
  const P = dedupe(poly);
  if (P.length < 3) return;
  const n = unit(newell(P));
  const u = unit(cross3([0, 1, 0], n));
  for (const piece of withoutDoor(P, door)) polyFan(out, 'glass', piece, col.storefront, n);
  const lift = (q) => add3(q, mul3(n, 0.05));
  const along = (p) => dot3(u, p);
  const values = P.map(along);
  const spacing = proxy?.shopSpacing ?? 1.55;
  const start = Math.ceil(Math.min(...values) / spacing) * spacing;
  for (let s = start; s <= Math.max(...values); s += spacing) {
    const strip = band(P, along, s - 0.07, s + 0.07);
    for (const piece of withoutDoor(strip, door))
      polyFan(out, 'steel', piece.map(lift), col.mullion, n);
  }
  for (const [y0, y1] of [
    [0, 0.45],
    [4.2, 4.42],
    [8.25, 8.6],
  ]) {
    const strip = band(P, (p) => p[1], y0, y1);
    const depth = proxy ? (q) => add3(q, mul3(n, 0.11)) : lift;
    for (const piece of withoutDoor(strip, door))
      polyFan(out, 'steel', piece.map(depth), col.mullion, n);
  }
}

const frame = JSON.parse(readFileSync(new URL('../footprint.json', import.meta.url), 'utf8'));
const block = frame.features.find((f) => f.id === '35184409145274').pieces;
const vertex = (piece, x, z) =>
  block[piece].outline.find((p) => Math.abs(p[0] - x) < 0.05 && Math.abs(p[1] - z) < 0.05) ??
  (() => {
    throw new Error(`footprint vertex ${x},${z} moved`);
  })();
// Chamfered corners of the mapped block (outward normal and offset of each corner line).
function line(a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    len = Math.hypot(dx, dz);
  const n = [-dz / len, dx / len];
  return [n, n[0] * a[0] + n[1] * a[1]];
}
const NE = line(vertex(1, -16.37, -64.91), vertex(1, -25.77, -56.79)); // Fifth and Spring
const NW = line(vertex(0, -26.17, 5.05), vertex(0, -22.05, 9.07)); // Fourth and Spring
const SWa = line(vertex(0, 14.1, 9.47), vertex(0, 29.2, 5.9)); // Fourth and Madison
const SWb = line(vertex(0, 29.2, 5.9), vertex(0, 45.77, -3.41));

/**
 * A plan section at height y: the rectangle x0..x1 (Spring..Madison) by z0..z1 (Fifth..Fourth)
 * cut by the mapped corner chamfers, as 8 vertices in outward order (an edge per line, some of
 * zero length), so consecutive sections loft into planar trapezoids.
 */
function section(y, x0, x1, z0, z1) {
  const lines = [[[-1, 0], -x0], NW, [[0, 1], z1], SWa, SWb, [[1, 0], x1], [[0, -1], -z0], NE];
  let poly = [
    [x0, 0, z0],
    [x0, 0, z1],
    [x1, 0, z1],
    [x1, 0, z0],
  ];
  for (const k of [1, 3, 4, 7]) {
    const [n, d] = lines[k];
    poly = clip(poly, (p) => n[0] * p[0] + n[1] * p[2], d, -1);
  }
  const tight = lines.map(([n]) => [n, Math.max(...poly.map((p) => n[0] * p[0] + n[1] * p[2]))]);
  return tight.map(([n1, d1], k) => {
    const [n2, d2] = tight[(k + 1) % tight.length];
    const det = n1[0] * n2[1] - n1[1] * n2[0];
    return [(d1 * n2[1] - n1[1] * d2) / det, y, (n1[0] * d2 - d1 * n2[0]) / det];
  });
}

// Edge indices in a section.
const SPRING = 0,
  CNW = 1,
  FOURTH = 2,
  CSWA = 3,
  CSWB = 4,
  MADISON = 5,
  FIFTH = 6,
  CNE = 7;

// Heights above the Fourth Avenue sidewalk. Fifth Avenue meets level 3 at 9.3 m; the Fifth Avenue
// elevation reads living room 9.3-18.6, books platform 27.5-41.5, reading room to 50.6 and the
// headquarters to the 56.4 m (185 ft) roof.
const Y = {
  base: -7,
  storefront: 8.6,
  box: 12.5,
  boxTop: 18.6,
  books: 27.5,
  booksTop: 41.5,
  hq: 50.6,
  hqMid: 54.0,
  roof: 56.7,
};
// Plan extents in the footprint frame: mapped block x -26.0..45.9, z -64.9..9.3.
const sections = [
  section(Y.base, -25.5, 44.5, -63.5, 0.5), // staff platform behind the storefront
  section(Y.storefront, -25.5, 44.5, -63.5, 0.5),
  section(Y.box, -26.0, 42.2, -63.5, 9.3), // living room and meeting platform over the plaza
  section(Y.boxTop, -26.0, 38.6, -63.5, 9.3),
  section(Y.books, -26.0, 33.4, -52.0, 5.5), // books spiral, cantilevered over Spring Street
  section(Y.booksTop, -26.0, 33.4, -52.0, 5.5),
  section(Y.hq, -7.3, 45.9, -64.9, -8.1), // headquarters, out over Fifth Avenue and Madison
  section(Y.hqMid, -7.3, 45.9, -64.9, -8.1),
  section(Y.roof, -7.3, 36.4, -64.9, -8.1),
];

/** Which glass each skin plane carries: clear, mesh-laminated (frosted) or seen from below. */
function treatment(pair, edge) {
  if (pair === 0) return edge === FIFTH || edge === CNE ? 'concrete' : 'storefront';
  if (pair === 1) {
    if (edge === MADISON) return col.frosted;
    if (edge === FIFTH || edge === CNE || edge === SPRING) return col.clear;
    return col.under; // underside of the meeting platform over the Fourth Avenue plaza
  }
  if (pair === 2) return edge === FIFTH || edge === CNE ? col.clear : col.frosted;
  if (pair === 3) return edge === SPRING ? col.clear : col.frosted; // living-room roof, Madison slope
  if (pair === 4) return col.books;
  if (pair === 5)
    return edge === FIFTH || edge === MADISON || edge === CSWB ? col.under : col.frosted;
  return col.frosted;
}

function skin(out, proxy) {
  for (let pair = 0; pair + 1 < sections.length; pair++) {
    const A = sections[pair],
      B = sections[pair + 1];
    for (let k = 0; k < 8; k++) {
      const j = (k + 7) % 8;
      const poly = [A[j], A[k], B[k], B[j]];
      const kind = treatment(pair, k);
      if (kind === 'concrete') polyFan(out, 'concrete', poly, col.concrete, newell(dedupe(poly)));
      else if (kind === 'storefront') {
        polyFan(
          out,
          'concrete',
          clip(poly, (p) => p[1], 0, -1),
          col.concrete,
          newell(dedupe(poly)),
        );
        storefront(
          out,
          clip(poly, (p) => p[1], 0, 1),
          proxy,
          k === FOURTH && !proxy?.silhouette ? fourthDoor : undefined,
        );
      } else {
        // The living-room wall and the Fifth and Spring corner carry the grid at twice the size.
        const big = (pair === 1 || pair === 2) && (k === FIFTH || k === CNE);
        skinFace(out, poly, kind, {
          scale: (big ? 2 : 1) * (proxy?.gridScale ?? 1),
          proxy,
          door: pair === 1 && k === FIFTH && !proxy?.silhouette ? fifthDoor : undefined,
        });
      }
    }
  }
  // Roof: the grid carries on over opaque panels.
  // Sections run counterclockwise seen from above, so the top cap faces up as listed.
  skinFace(out, sections.at(-1), col.panel, { slot: 'panel', scale: proxy?.gridScale ?? 1, proxy });
}

function ground(out, silhouette = false) {
  // Fourth Avenue plaza under the overhang, from the storefront to the property line.
  const plaza = [
    [-26.1, 0.5],
    [-26.17, 5.05],
    [-22.05, 9.07],
    [14.1, 9.47],
    [29.2, 5.9],
    [38.81, 0.5],
  ];
  const canCap = typeof out.addCap === 'function';
  extrude(out, 'paving', plaza, Y.base, 0.05, col.paving, { top: canCap });
  if (!canCap) {
    const triangles = triangulate(plaza.flat());
    for (let i = 0; i < triangles.length; i += 3) {
      const points = triangles.slice(i, i + 3).map((id) => [plaza[id][0], 0.05, plaza[id][1]]);
      if (newell(points)[1] < 0) points.reverse();
      polyFan(out, 'paving', points, col.paving, [0, 1, 0]);
    }
  }
  if (!silhouette) {
    // Fourth Avenue: the sidewalk approach continues across the covered plaza.
    const F4 = facade([fourthDoor.x, 0.5], [1, 0]);
    const y4 = fourthDoor.sill;
    const h4 = fourthDoor.head;
    fbox(out, 'concrete', F4, -3.4, -2.4, y4, h4 + 1.6, -0.2, 0.83, col.portal);
    fbox(out, 'concrete', F4, 2.4, 3.4, y4, h4 + 1.6, -0.2, 0.83, col.portal);
    fbox(out, 'concrete', F4, -2.4, 2.4, h4, h4 + 1.6, -0.2, 0.83, col.portal, { bottom: true });
    fbox(out, 'door', F4, -2.4, 2.4, y4, h4 + 0.05, -0.25, -0.16, col.door);
    // Fifth Avenue: a short tiled sill joins the higher public edge.
    const F5 = facade([fifthDoor.x, -63.5], [-1, 0]);
    const y5 = fifthDoor.sill;
    const h5 = fifthDoor.head;
    fbox(out, 'paving', F5, -3.4, 3.4, y5 - 0.44, y5, -0.39, 1.21, col.paving);
    fbox(out, 'door', F5, -3.4, 3.4, y5, h5 + 0.05, -0.26, -0.17, col.door);
    for (const u of [-3.4, -0.08, 3.24])
      fbox(out, 'steel', F5, u, u + 0.16, y5, h5, -0.25, 0.17, col.frame);
    fbox(out, 'steel', F5, -3.4, 3.4, h5, h5 + 0.21, -0.25, 0.17, col.frame, { bottom: true });
  }
  // Rooftop: the concrete core's mechanical penthouse in the southwest quadrant.
  abox(out, 'penthouse', [14, Y.roof - 0.2, -24], [34, 61.6, -10.5], col.penthouse, {
    bottom: false,
  });
}

export function buildMaster(out) {
  skin(out);
  ground(out);
}

function buildProxy(out, profile) {
  skin(out, profile);
  ground(out, profile.silhouette);
}

export function buildSkyline(out) {
  buildProxy(out, {
    silhouette: true,
    gridScale: 12.4,
    member: 0.62,
    edge: 0.54,
    frameMinLength: 18,
    minimumGridArea: 44,
    shopSpacing: 6.2,
  });
}

export function buildDistrict(out) {
  buildProxy(out, { gridScale: 2.25, member: 0.27, edge: 0.38, shopSpacing: 2.2 });
}

export function buildStreet(out) {
  buildProxy(out, { gridScale: 1.03, member: 0.2, edge: 0.34, shopSpacing: 1.55 });
}
