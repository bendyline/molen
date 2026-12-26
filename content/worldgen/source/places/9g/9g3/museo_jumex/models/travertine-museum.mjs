import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  walls: { slot: 'wall', graph: 'stone_travertine', roughness: 0.88, metallic: 0 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
  roof: { slot: 'roof', graph: 'stone_travertine', roughness: 0.91, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_stainless', roughness: 0.66, metallic: 0.24 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3, metallic: 0.09 },
};

const stone = rgb('d9ceba');
const slabs = [stone, rgb('d6cbb7'), rgb('dbd1bd'), rgb('d4c9b4'), rgb('d8cdb8')];
const joint = rgb('a0947f');
const stoneSoffit = rgb('a99a85');
const concrete = rgb('dfdcd1');
const shadedConcrete = rgb('c2beb3');
const window = rgb('5e6d71');
const skylight = rgb('929d9e');
const metal = rgb('aaadaa');
const plazaY = 4.18;
// Three stone volumes stand on each other; each lower one steps in and shows a soffit above it.
// Courses, panels and openings are counted in the open photographs (see reference-rights/open-review.md).
const course = 0.963;
const soffitY = 6.79;
const loggiaTop = 16.42;
const upperY = 23.16;
const loggiaY = soffitY + 4 * course;
const lowRoof = 32.25;
const highRoof = 39.95;
const step = 0.42;
const panelCounts = [18, 19, 18, 10]; // north, east, south, west
const roofRing = [
  [-22.8421, -1.6364], [10.5393, -19.9039], [19.7349, 18.557], [-18.4542, 18.1117],
];
const courtRing = [
  [-45.88, 8.31], [9.23, -25.15], [20.60, 23.71], [-42.51, 22.37],
];

function face(out, surface, points, tint) {
  const normal = normalFor(...points);
  const uv = points.map(([x, y, z]) => Math.abs(normal[1]) > 0.6 ? [x, z] : [x + z, y]);
  if (points.length === 3) out.addTriangle(surface, 'palette:#ffffff', points, normal, uv, tint);
  else out.addQuad(surface, 'palette:#ffffff', points, normal, uv, tint);
}
function point([x, z], y) {
  return [x, y, z];
}
function between(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
function side(out, surface, a, b, y0, y1, tint) {
  face(out, surface, [point(a,y0), point(a,y1), point(b,y1), point(b,y0)], tint);
}
function slab(out, surface, ring, y0, y1, tint) {
  for (let i = 0; i < ring.length; i++) side(out, surface, ring[i], ring[(i+1)%ring.length], y0, y1, tint);
  for (let i = 2; i < ring.length; i++) {
    face(out, surface, [point(ring[0],y1), point(ring[i],y1), point(ring[i-1],y1)], tint);
    face(out, surface, [point(ring[0],y0), point(ring[i-1],y0), point(ring[i],y0)], tint);
  }
}
function stair(out, outer, inner, y0, steps, foot = y0 - 0.1) {
  for (let i = 0; i < steps; i++) {
    const start = i / steps;
    const end = (i + 1) / steps;
    const ring = [between(outer[0],inner[0],start), between(outer[0],inner[0],end),
      between(outer[1],inner[1],end), between(outer[1],inner[1],start)];
    slab(out, 'concrete', ring, foot, y0 + (plazaY - y0) * end, concrete);
  }
}
function column(out, x, z, detail) {
  const sides = detail > 0 ? 12 : 6;
  const ring = (radius) => Array.from({ length: sides }, (_, i) => {
    const a = i * Math.PI * 2 / sides;
    return [x + Math.cos(a) * radius, z + Math.sin(a) * radius];
  });
  const lower = ring(0.72);
  const upper = ring(0.83);
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    face(out, 'concrete', [point(lower[i],plazaY),point(upper[i],soffitY),
      point(upper[j],soffitY),point(lower[j],plazaY)], concrete);
  }
}
/** The outline moved inward by `inset` meters. */
function insetRing(inset) {
  return roofRing.map((p, i) => {
    const before = roofRing[(i + 3) % 4];
    const after = roofRing[(i + 1) % 4];
    const unit = (a, b) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    };
    const u = unit(before, p);
    const v = unit(p, after);
    // Intersection of the two edges, each moved toward the inside.
    const cross = u[0] * v[1] - u[1] * v[0];
    return [p[0] + (inset * (v[0] - u[0])) / cross, p[1] + (inset * (v[1] - u[1])) / cross];
  });
}
/** Part of a stone wall in panel units; near views show each slab and its open joint in one plane. */
function stoneField(out, a, b, count, [p0, p1], y0, y1, rows, detail, seed = 0) {
  if (detail < 2) return side(out, 'walls', between(a, b, p0 / count), between(a, b, p1 / count), y0, y1, stone);
  const width = Math.hypot(b[0] - a[0], b[1] - a[1]) / count;
  const gap = 0.02 / width;
  for (let i = p0; i < p1; i++) {
    const left = i > p0 ? gap : 0;
    const right = i < p1 - 1 ? gap : 0;
    if (left) side(out, 'walls', between(a, b, (i - gap) / count), between(a, b, (i + gap) / count), y0, y1, joint);
    const c = between(a, b, (i + left) / count);
    const d = between(a, b, (i + 1 - right) / count);
    for (let j = 0; j < rows; j++) {
      const low = y0 + ((y1 - y0) * j) / rows + (j ? 0.02 : 0);
      const high = y0 + ((y1 - y0) * (j + 1)) / rows - (j < rows - 1 ? 0.02 : 0);
      if (j) side(out, 'walls', c, d, low - 0.04, low, joint);
      side(out, 'walls', c, d, low, high, slabs[(i * 7 + j * 11 + seed * 3 + ((i * j) % 3)) % slabs.length]);
    }
  }
}
/** One stone volume. `openings` name first and last panel, sill course, depth and glazing; they reach its top. */
function volume(out, inset, y0, y1, rows, openings, detail) {
  const ring = insetRing(inset);
  for (let i = 0; i < 4; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % 4];
    const count = panelCounts[i];
    const opening = openings[i];
    if (!opening) {
      stoneField(out, a, b, count, [0, count], y0, y1, rows, detail, i);
      continue;
    }
    const [p0, p1, sill, depth, glazed] = opening;
    const sillY = y0 + ((y1 - y0) * sill) / rows;
    stoneField(out, a, b, count, [0, count], y0, sillY, sill, detail, i);
    stoneField(out, a, b, count, [0, p0], sillY, y1, rows - sill, detail, i + 1);
    stoneField(out, a, b, count, [p1, count], sillY, y1, rows - sill, detail, i + 2);
    const ends = [between(a, b, p0 / count), between(a, b, p1 / count)];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [c, d] = ends.map(([x, z]) => [x - (depth * (b[1] - a[1])) / length, z + (depth * (b[0] - a[0])) / length]);
    side(out, 'walls', ends[0], c, sillY, y1, stone);
    side(out, 'walls', d, ends[1], sillY, y1, stone);
    side(out, glazed ? 'glass' : 'concrete', c, d, sillY, y1, glazed ? window : shadedConcrete);
    face(out, 'concrete', [point(ends[0], sillY), point(c, sillY), point(d, sillY), point(ends[1], sillY)], concrete);
    face(out, 'concrete', [point(ends[1], y1), point(d, y1), point(c, y1), point(ends[0], y1)], concrete);
    if (glazed && detail) {
      const panes = Math.round((length * (p1 - p0)) / count / 2.0);
      for (let k = 1; k < panes; k++) {
        const lift = ([x, z]) => [x + (0.05 * (b[1] - a[1])) / length, z - (0.05 * (b[0] - a[0])) / length];
        side(out, 'trim', lift(between(c, d, (k - 0.018) / panes)), lift(between(c, d, (k + 0.018) / panes)), sillY, y1, metal);
      }
    }
  }
}
/** The underside that shows where a volume stands out over the one below. */
function overhang(out, outer, inner, y) {
  const a = insetRing(outer);
  const b = insetRing(inner);
  for (let i = 0; i < 4; i++) {
    const k = (i + 1) % 4;
    face(out, 'walls', [point(a[i], y), point(a[k], y), point(b[k], y), point(b[i], y)], stoneSoffit);
  }
}
function plazaLoggiaRail(out, detail) {
  const ring = insetRing(2 * step);
  const inward = ([x, z]) => [x + 0.22, z];
  const start = inward(between(ring[3], ring[0], 0.2));
  const end = inward(between(ring[3], ring[0], 0.8));
  side(out, 'trim', start, end, loggiaY + 1.02, loggiaY + 1.07, metal);
  if (detail) {
    for (let i = 1; i < 41; i++) {
      side(out, 'trim', between(start, end, (i - 0.06) / 41),
        between(start, end, (i + 0.06) / 41), loggiaY, loggiaY + 1.02, metal);
    }
  }
}
/** Four teeth: each rises from the west, its glazed slope turned to the western sky, and drops sheer on the east. */
function roof(out, detail) {
  for (let i = 0; i < 4; i++) {
    const nw = between(roofRing[0], roofRing[1], i / 4);
    const sw = between(roofRing[3], roofRing[2], i / 4);
    const ne = between(roofRing[0], roofRing[1], (i + 1) / 4);
    const se = between(roofRing[3], roofRing[2], (i + 1) / 4);
    // Gables to the north and south, in the wall plane.
    const rows = detail > 1 ? 8 : 1;
    for (const [low, high, turned] of [[nw, ne, false], [sw, se, true]]) {
      for (let j = 0; j < rows; j++) {
        const cut = (t) => point(between(low, high, t), lowRoof + (highRoof - lowRoof) * t);
        const foot = (t) => point(high, lowRoof + (highRoof - lowRoof) * t);
        const strip = (t0, t1, tint) => {
          const ring = t0 === 0 ? [cut(0), cut(t1), foot(t1), foot(0)] : [cut(t0), cut(t1), foot(t1), foot(t0)];
          const shape = t1 === 1 ? [cut(t0), foot(1), foot(t0)] : ring;
          face(out, 'walls', turned ? shape.reverse() : shape, tint);
        };
        const thin = 0.04 / (highRoof - lowRoof);
        if (j) strip(j / rows, j / rows + thin, joint);
        strip(j / rows + (j ? thin : 0), (j + 1) / rows, rows === 1 ? stone : slabs[(i * 2 + j * 3) % slabs.length]);
      }
    }
    // The sheer east side of the tooth; the last one belongs to the east wall.
    if (i < 3) side(out, 'walls', ne, se, lowRoof, highRoof, stone);
    // The slope: a stone frame round the rooflight, every part in the one plane.
    const at = (across, up) => {
      const west = between(nw, sw, across);
      const east = between(ne, se, across);
      return point(between(west, east, up), lowRoof + (highRoof - lowRoof) * up);
    };
    const tile = (surface, x0, x1, u0, u1, tint) =>
      face(out, surface, [at(x0, u0), at(x1, u0), at(x1, u1), at(x0, u1)], tint);
    tile('roof', 0, 0.06, 0, 1, stone);
    tile('roof', 0.94, 1, 0, 1, stone);
    tile('roof', 0.06, 0.94, 0, 0.1, stone);
    tile('roof', 0.06, 0.94, 0.94, 1, stone);
    const lights = detail ? 9 : 1;
    const bar = detail ? 0.0025 : 0;
    for (let k = 0; k < lights; k++) {
      const x0 = 0.06 + (0.88 * k) / lights;
      const x1 = 0.06 + (0.88 * (k + 1)) / lights;
      if (k) tile('trim', x0 - bar, x0 + bar, 0.1, 0.94, metal);
      tile('glass', x0 + (k ? bar : 0), x1 - (k < lights - 1 ? bar : 0), 0.1, 0.94, skylight);
    }
  }
}
function build(out, detail) {
  slab(out, 'concrete', courtRing, 0, plazaY, concrete);
  stair(out, [[-45.31,7.33],[-37.91,2.84]], [[-44.72,7.61],[-37.33,3.14]], 3.53, 4);
  stair(out, [[-26.11,-9.10],[-8.60,-18.49]], [[-24.42,-4.74],[-6.97,-15.36]], 0.1, 22, -0.6);
  stair(out, [[-7.86,23.92],[-2.55,24.07]], [[-8.67,22.58],[-3.34,22.70]], 3.36, 5);
  slab(out, 'glass', [[-10.52,-3.59],[3.27,-6.82],[5.77,4.67],[-8.12,8.33]], plazaY, soffitY, window);
  slab(out, 'concrete', [[3.27,-6.82],[8.96,-8.01],[13.64,11.43],[7.92,13.50]], plazaY, soffitY, shadedConcrete);
  slab(out, 'concrete', [[-14.19,5.30],[-9.56,4.08],[-7.09,13.71],[-11.71,14.85]], plazaY, soffitY, shadedConcrete);
  for (const [x,z] of [
    [-20.60,-0.47],[-18.69,7.66],[-16.69,15.79],[-8.31,15.97],[0.06,16.15],
    [8.43,16.33],[16.89,16.51],[14.82,7.94],[12.91,-0.19],[11.00,-8.32],
    [8.93,-16.89],[1.55,-12.83],[-5.83,-8.68],[-13.22,-4.53],
  ]) column(out, x, z, detail);
  // Lower volume: the public loggia opens west, north and south; no open photograph shows the east side.
  const low = insetRing(2 * step);
  face(out, 'concrete', [point(low[0], soffitY), point(low[1], soffitY), point(low[2], soffitY), point(low[3], soffitY)], concrete);
  volume(out, 2 * step, soffitY, loggiaTop, 10, {
    0: [2, 12, 4, 2.4, true], 1: [8, 14, 4, 2.6, false], 2: [2, 11, 4, 1.4, true], 3: [2, 8, 4, 4.9, false],
  }, detail);
  plazaLoggiaRail(out, detail);
  overhang(out, step, 2 * step, loggiaTop);
  volume(out, step, loggiaTop, upperY, 7, { 0: [5, 9, 2, 1.6, true] }, detail);
  overhang(out, 0, step, upperY);
  volume(out, 0, upperY, lowRoof, 9, {}, detail);
  stoneField(out, roofRing[1], roofRing[2], panelCounts[1], [0, panelCounts[1]], lowRoof, highRoof, 8, detail);
  roof(out, detail);
}
export const buildSkyline = outward(out => build(out, 0));
export const buildDistrict = outward(out => build(out, 1));
export const buildMaster = outward(out => build(out, 2));
