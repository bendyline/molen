/**
 * 100 Liverpool Street: a graphite metal and glass office block of waving storeys over a tall recessed
 * ground floor on round columns, with planted terraces that step up from the west and the south.
 *
 * The plan is the map's: building parts 1493344588 to 1493344602 of OpenStreetMap, cut into the lines
 * they share. Each line is [part on its left, part on its right, points]; 0 is the open street, 700 the
 * strip at the north end that only the outline of the whole building covers. Walls stand where the
 * two parts beside a line differ in height. Frame: +Z faces south-south-west, +X east-south-east.
 */
import {
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'Broadgate pale blue-grey glass',
    slot: 'window',
    metallic: 0.25,
    roughness: 0.26,
  },
  frame: { graph: 'metal_painted', slot: 'trim', metallic: 0.24, roughness: 0.59 },
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.84 },
  planted: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.95 },
};

const FOOT = -2.6;
const STREET = 8; // underside of the hanging storeys
/** Storey lines: eight metres of ground floor, then office floors of about four metres. */
const FLOORS = [11.6, 15.6, 19.6, 23.6, 27.6, 31.6, 35.6, 39.6, 43.6, 47.8, 50.8];
/** Underside and roof of every part. */
const PARTS = new Map([
  [588, [STREET, 35.6]],
  [589, [0, 43.6]],
  [590, [43.6, 50.8]],
  [591, [0, 35.6]],
  [592, [0, 50.8]],
  [593, [0, 44.6]],
  [594, [STREET, 50.8]],
  [595, [0, 47.8]],
  [596, [STREET, 50.8]],
  [598, [0, 43.6]],
  [599, [0, 39.6]],
  [600, [0, 31.6]],
  [601, [STREET, 27.6]],
  [602, [0, 27.6]],
  [700, [0, 31.6]],
]);
const PLANT = 53; // top of the roof plant

const GRAPHITE = rgb('3f444a');
const DARK = rgb('34383d');
const BAND = rgb('676d71');
const GLASS = rgb('8ea4ae');
const SHOP = rgb('5c6467');
const COPING = rgb('aeb3b5');
const COLUMN = rgb('c4beb2');
const PAVING = rgb('a9a69d');
const STONE = rgb('8e8b84');
const LEAF = rgb('5d6e45');
const RAIL = rgb('b4c3c8');
const tint = (c, k) => c.map((v) => v * k);

const LINES = [
  [591, 0, '-33.6 1, -33.5 1.7'],
  [0, 600, '-33.6 1, -34.2 -0.8'],
  [600, 591, '-33.6 1, -33.7 -0.7, -32.8 -7.2, -32.1 -8.5, -31.1 -8.7, -17.1 -7.5, -14.2 -8, -10.9 -9.1, -8 -11.9, -5.7 -15, -4.9 -17, -3.5 -22.9'],
  [588, 0, '-33.5 1.7, -34.4 8.9, -34.7 10.1, -35.4 11, -36.7 12.2, -40.9 13.7, -42.8 15.1, -44.3 17.4, -45.7 23.2, -46.6 26.2, -47.6 29.2, -50.4 35.9, -51.1 38.8, -51.2 42.1, -50.3 45.5, -49.2 48.3, -47.7 50.3, -46.3 51.7, -44.7 52.5, -42.9 52.9, -41.4 53, -38.9 52.6, -31.2 50.3, -28.1 49.8, -18.7 48.9, -6.2 48, 2.6 48.2, 11.4 48.9, 24.6 50.4, 26.1 49.8, 26.7 49.3, 27.8 47.6, 28.8 23.8, 28.6 22.6, 28.1 21.6, 24.6 17.8, 23.5 16, 22.9 12.7, 23.2 10.5, 24.6 8.1, 27.5 5.9'],
  [591, 588, '-33.5 1.7, -34 9.3, -34.4 10.5, -34.7 11.2, -36.3 12.7, -38 13.4, -39.7 14.4, -41 15.4, -42.1 16.6, -43 18.4, -43.9 22.8, -45.7 29.5, -48.2 36.9, -48.8 40.2, -48.3 44.2, -47.5 46.6, -46.4 48.6, -45.1 50.2, -43.4 51.1, -40.7 51.3, -38.2 50.7, -29.5 48.1, -19.5 46.9, -6.4 45.9, 2.4 46.2, 10.9 46.7, 22.3 48.3, 24.7 48.1, 25.8 47.5, 26.6 46.2, 27.6 24.1, 27.1 22.8, 25.5 21.1, 22.2 18.2'],
  [601, 602, '-35.1 -3.8, -36 -5.1, -36.9 -6, -37.8 -7.4, -38.4 -9.1, -38.4 -10.9, -37.7 -20.1, -13.6 -18.1, -11.1 -19.4, -9.3 -20.8, -8.2 -22.8'],
  [602, 600, '-35.1 -3.8, -36.1 -6, -36.4 -7.8, -35.7 -13.9, -35.3 -14.5, -18.7 -13.4, -16.8 -13.5, -13.6 -14.3, -12 -15.3, -9.7 -17.7, -8.7 -19.6, -8.3 -21.4, -8.2 -22.8'],
  [600, 601, '-35.1 -3.8, -34.2 -0.8'],
  [601, 600, '-8.2 -22.8, -7.2 -34.3'],
  [591, 599, '-35.1 16.5, -33.2 13.6, -32.4 12, -31.9 10.2, -30.8 -3.1, -30.6 -3.7, -30 -4.3, -29.1 -4.6, -15.1 -3.4, -12.2 -4.3, -10.9 -5, -8.4 -7, -6.3 -9.2, -4.5 -12.9, -4 -15.6, -3.5 -22.9'],
  [599, 589, '-35.1 16.5, -32.4 14.1, -30.3 13, -27.4 12.4, -6.4 14.1'],
  [589, 591, '-35.1 16.5, -36.5 20.4, -37.1 26.5, -39.2 33.1, -41.5 37.3, -41.9 39.7, -41.5 42, -40.5 43.9, -39 45.3, -37 46.1, -34.4 45.9, -29.6 44.2, -23.6 42.7, -20.1 42, -16.8 41.6, -9.3 41.2, -4.8 41.2, 0.5 41.5, 8.5 42.3, 18.6 44, 20.8 44.1, 22 43.5, 22.7 42.8, 23.1 41.7, 24.4 24.7, 24.3 22.3, 23.5 20.1, 22.2 18.2'],
  [600, 700, '1 -85.7, -3.4 -86'],
  [700, 599, '1 -85.7, 5.7 -85.4'],
  [599, 600, '1 -85.7, -3.5 -22.9'],
  [595, 599, '5.7 -85.4, 1.5 -22.2'],
  [700, 595, '5.7 -85.4, 10.6 -84.9'],
  [0, 601, '-34.2 -0.8, -35.3 -2.3, -38.1 -5.5, -39 -6.9, -39.7 -8.8, -40 -11, -39 -21.2, -38.4 -21.8, -13.9 -19.7, -11.8 -20.6, -10.3 -21.9, -9 -24.1, -8 -28.6, -7.2 -34.3'],
  [594, 0, '27.5 5.9, 29.5 4.8, 30.7 3.6, 31.3 2.3, 31.7 0.5, 36.9 -85.7, 34.9 -85.9'],
  [592, 594, '27.5 5.9, 28.5 5, 29.4 3.5, 34.7 -82.9'],
  [588, 592, '27.5 5.9, 24.7 6.1, 21.8 6'],
  [600, 0, '-3.4 -86, -7.2 -34.3'],
  [0, 700, '-3.4 -86, -3.2 -87, -2.4 -88.1, -0.8 -88.6, 12.8 -87.6'],
  [589, 598, '20.4 16.9, 18.1 16.2, -4.2 14.3'],
  [598, 588, '20.4 16.9, 19.3 15.9, 18.6 14.5, 18.3 12.2, 18.6 10.3, 19.2 8.7, 20.2 7, 21.8 6'],
  [588, 589, '20.4 16.9, 22.2 18.2'],
  [598, 599, '1.5 -22.2, 1 -19.1, -0.7 -12.5, -1.5 -10, -2.5 -8.2, -3.8 -6.6, -6.3 -4.6, -7 -3.8, -7.3 -2.6, -7.2 -1.7, -6.8 -0.6'],
  [595, 598, '1.5 -22.2, 0.3 -5.4, 0.3 -1.7, 0.6 -0.2, 1.4 1.1, 2.7 2.7, 4 3.9, 6 4.8, 10.2 5.3'],
  [592, 595, '10.6 -84.9, 5.5 -0.3, 6 1.6, 7.6 4, 8.7 4.8, 10.2 5.3'],
  [700, 596, '10.6 -84.9, 10.8 -85.8, 11.2 -86.6, 11.9 -87.2, 12.8 -87.6'],
  [596, 592, '10.6 -84.9, 34.7 -82.9'],
  [598, 592, '21.8 6, 10.2 5.3'],
  [596, 594, '34.7 -82.9, 34.9 -85.9'],
  [593, 589, '-6.4 14.1, -4.2 14.3'],
  [599, 593, '-6.4 14.1, -8.7 12.8, -10.4 11.1, -11.6 8.7, -11.9 6.1, -11.2 3.5, -9.8 1.3, -7.7 -0.3, -6.8 -0.6'],
  [596, 0, '34.9 -85.9, 12.8 -87.6'],
  [598, 593, '-6.8 -0.6, -5.2 -1, -2.5 -0.9, -0.1 0.1, 1.9 1.9, 3 4, 3.4 6.4, 3.1 8.8, 2 10.9, 0.3 12.7, -1.8 13.8, -4.2 14.3'],
  [590, 589, '-33 29.4, -33.7 31.4, -33.8 33.3, -33.3 35.1, -32.3 36.9, -30.6 38.2, -28.6 39.2, -24.9 39.6, -20.9 38.8, -14 37.9, -9.7 37.6, -3.6 37.6, 8.1 38.4, 11.7 39.1, 13.7 39.7, 16.2 39.9, 18.1 39, 19 37.8, 19.5 36.1, 20.3 24.6, 20.1 23, 19.2 21.3, 17.9 20, 16.3 19.3, 14.4 19, -25.7 16.3, -28 17.2, -29.6 18.3, -30.7 19.7, -31.4 21.4, -31.5 23.9, -32.3 27.3, -33 29.4'],].map(([left, right, text]) => [left, right, text.split(', ').map((p) => p.split(' ').map(Number))]);

function thin(points, tolerance) {
  if (points.length < 3) return points;
  const [a, b] = [points[0], points.at(-1)];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const away = ([x, z]) =>
    length < 1e-6
      ? Math.hypot(x - a[0], z - a[1])
      : Math.abs((x - a[0]) * (b[1] - a[1]) - (z - a[1]) * (b[0] - a[0])) / length;
  let far = 1;
  for (let i = 2; i < points.length - 1; i++) if (away(points[i]) > away(points[far])) far = i;
  if (away(points[far]) <= tolerance) return [a, b];
  return [...thin(points.slice(0, far + 1), tolerance).slice(0, -1), ...thin(points.slice(far), tolerance)];
}

/** Every part as an outward ring of { a, b, other }, with mitred directions at the corners. */
function rings(tolerance) {
  const lines = LINES.map(([left, right, points]) => [left, right, thin(points, tolerance)]);
  const found = new Map();
  for (const part of PARTS.keys()) {
    const own = lines.flatMap(([left, right, points]) => {
      if (left === part) return [{ other: right, points }];
      // The top floors stand on the roof of 589, inside its edge.
      if (right === part && left !== 590) return [{ other: left, points: points.toReversed() }];
      return [];
    });
    const edges = [];
    let next = own.shift();
    while (next) {
      const { other, points } = next;
      for (let i = 1; i < points.length; i++) edges.push({ other, a: points[i - 1], b: points[i] });
      const end = String(points.at(-1));
      const at = own.findIndex((line) => String(line.points[0]) === end);
      next = at < 0 ? undefined : own.splice(at, 1)[0];
    }
    if (own.length || String(edges.at(-1).b) !== String(edges[0].a))
      throw new Error(`Part ${part} is not closed`);
    for (const edge of edges) edge.face = wallFace(edge.a, edge.b);
    edges.forEach((edge, i) => {
      const [p, q] = [edges.at(i - 1).face.normal, edge.face.normal];
      const k = 1 / Math.max(0.5, 1 + p[0] * q[0] + p[1] * q[1]);
      edge.mitre = [(p[0] + q[0]) * k, (p[1] + q[1]) * k];
    });
    edges.forEach((edge, i) => {
      edge.mitreB = edges[(i + 1) % edges.length].mitre;
    });
    found.set(part, edges);
  }
  return found;
}

const inside = (edges, x, z) => {
  let odd = false;
  for (const { a, b } of edges)
    if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) odd = !odd;
  return odd;
};

/** Horizontal faces of a ring, with an optional ring cut out of it. */
function cap(out, slot, ring, y, up, color, hole = []) {
  const points = [...ring, ...hole];
  const index = earcut(points.flat(), hole.length ? [ring.length] : [], 2);
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = index.slice(i, i + 3).map((k) => [points[k][0], y, points[k][1]]);
    const rises = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0;
    if (rises === up) tri(out, slot, a, b, c, color);
    else tri(out, slot, a, c, b, color);
  }
}

/** The heights of an edge that its neighbour leaves open. */
function open([low, high], other) {
  if (!other) return [[low, high]];
  const [under, over] = PARTS.get(other);
  return [
    [low, Math.min(high, under)],
    [Math.max(low, over), high],
  ].filter(([a, b]) => b - a > 0.05);
}

const at = ([x, z], [mx, mz], d, y) => [x + mx * d, y, z + mz * d];

function wall(out, edge, y0, y1, level) {
  const { a, b, mitre, mitreB, face } = edge;
  const strip = (slot, d0, low, d1, high, color) =>
    quad4(out, slot, at(a, mitre, d0, low), at(b, mitreB, d0, low), at(b, mitreB, d1, high), at(a, mitre, d1, high), color);
  const [nx, nz] = face.normal;
  const light = 1 + 0.06 * nz - 0.05 * nx;
  strip('glazing', 0, y0, 0, y1, tint(y1 <= STREET ? SHOP : GLASS, light));
  if (level === 0) {
    // From far away the graphite storeys are what one sees; the glass is a stripe in them.
    const from = y1 <= STREET ? y1 : Math.max(y0, STREET);
    const lines = FLOORS.filter((y) => y > from + 0.5 && y <= y1 + 0.01);
    if (lines.length && lines.length < 3) strip('frame', 0.1, y1 - 1.6, 0.1, y1, GRAPHITE);
    else for (const y of lines.filter((_, i) => i % 2)) strip('frame', 0.1, y - 2.6, 0.1, y, GRAPHITE);
    return;
  }
  if (y1 <= STREET) {
    strip('frame', 0.1, 4, 0.1, 4.4, DARK);
    return;
  }
  for (const y of FLOORS) {
    if (y <= y0 + 0.5 || y > y1 + 0.01) continue;
    const top = Math.abs(y - y1) < 0.05;
    if (level === 1 && !top) {
      strip('frame', 0.1, y - 0.9, 0.1, y + 0.4, DARK);
      continue;
    }
    const [deep, low, high] = [0.52, y - (level === 2 ? 0.42 : 0.9), top ? y : y - 0.1];
    strip('frame', deep, low, deep, high, top ? GRAPHITE : DARK);
    strip('frame', 0, low, deep, low, DARK);
    strip('frame', deep, high, 0, high, top ? COPING : GRAPHITE);
    // Pierced metal bands over and under the glass of each floor.
    if (level === 2) {
      strip('frame', 0.07, y - 0.95, 0.07, low, BAND);
      if (!top) strip('frame', 0.07, high, 0.07, y + 0.42, BAND);
    }
  }
}

/** Upright metal blades at an even pace along the open edges of a part, ground posts below. */
function blades(out, edges, part, level) {
  const pace = level === 2 ? 1.7 : 5.2;
  const [width, deep] = level === 2 ? [0.24, 0.43] : [0.5, 0.36];
  let walked = pace / 2;
  let count = 0;
  for (const edge of edges) {
    const { length, P } = edge.face;
    const spans = open(PARTS.get(part), edge.other);
    for (; walked < length; walked += pace) {
      count++;
      const u = Math.min(length - width - 0.02, Math.max(width + 0.02, walked));
      if (length < 2 * width + 0.05) continue;
      for (const [low, high] of spans) {
        const [y0, y1] = [Math.max(low, STREET), high - 0.05];
        if (y1 > y0) {
          // The ridge sits off the middle, so that a blade turns one broad and one narrow side.
          const ridge = u + width * 0.6;
          quad4(out, 'frame', P(u - width, y0, 0.01), P(ridge, y0, deep), P(ridge, y1, deep), P(u - width, y1, 0.01), GRAPHITE);
          quad4(out, 'frame', P(ridge, y0, deep), P(u + width, y0, 0.01), P(u + width, y1, 0.01), P(ridge, y1, deep), DARK);
        }
        if (low < STREET && level === 2 && count % 2)
          quad4(out, 'frame', P(u - 0.07, 0, 0.12), P(u + 0.07, 0, 0.12), P(u + 0.07, STREET, 0.12), P(u - 0.07, STREET, 0.12), DARK);
      }
    }
    walked -= length;
  }
}

/** Round concrete columns under the hanging storeys, set back from their edge. */
function columns(out, edges, level) {
  const pace = level === 2 ? 6 : 9;
  const sides = level === 2 ? 8 : 4;
  let walked = 2.4;
  for (const edge of edges) {
    if (edge.other) continue;
    const { length, P } = edge.face;
    for (; walked < length; walked += pace) {
      const [x, , z] = P(walked, 0, -0.95);
      const p = (k, y) => {
        const t = (-2 * Math.PI * k) / sides;
        return [x + Math.cos(t) * 0.5, y, z + Math.sin(t) * 0.5];
      };
      for (let k = 0; k < sides; k++)
        quad4(out, 'base', p(k, FOOT), p(k + 1, FOOT), p(k + 1, STREET), p(k, STREET), COLUMN);
    }
    walked -= length;
  }
}

function shrub(out, x, y, z, radius, height, color) {
  const p = (k, r, h) => {
    const t = (-2 * Math.PI * k) / 5 + x;
    return [x + Math.cos(t) * radius * r, y + height * h, z + Math.sin(t) * radius * r];
  };
  for (let k = 0; k < 5; k++) {
    quad4(out, 'planted', p(k, 0.75, 0), p(k + 1, 0.75, 0), p(k + 1, 1, 0.6), p(k, 1, 0.6), tint(color, 0.8));
    tri(out, 'planted', p(k, 1, 0.6), p(k + 1, 1, 0.6), [x, y + height, z], color);
  }
}

/** Glass balustrades and planting along the open edges of the terraces. */
function terraces(out, plan, level) {
  const roofAt = (x, z) => {
    let top = 0;
    for (const [part, edges] of plan) if (inside(edges, x, z)) top = Math.max(top, PARTS.get(part)[1]);
    return top;
  };
  for (const [part, edges] of plan) {
    const y = PARTS.get(part)[1];
    let walked = 1.5;
    for (const edge of edges) {
      const { a, b, mitre, mitreB, face } = edge;
      if (edge.other && PARTS.get(edge.other)[1] > y - 0.05) continue;
      if (level === 2 && part !== 593) {
        const rail = (d0, d1, side) => {
          const q = [at(a, mitre, d0, y), at(b, mitreB, d0, y), at(b, mitreB, d1, y + 1.1), at(a, mitre, d1, y + 1.1)];
          quad4(out, 'glazing', ...(side ? q : q.toReversed()), RAIL);
        };
        rail(-0.2, -0.2, true);
        rail(-0.25, -0.25, false);
      }
      if (y > 48 || part === 593) continue;
      const pace = level === 2 ? 3 : 20;
      for (; walked < face.length; walked += pace) {
        const [x, , z] = face.P(walked, 0, -1.35);
        const clear = [
          [0, 0],
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ].every(([dx, dz]) => roofAt(x + dx * 0.95, z + dz * 0.95) === y);
        if (!clear) continue;
        const swing = Math.abs(Math.sin(x * 7.3 + z * 3.1));
        if (level === 2 && swing < 0.45) continue; // loose groups, not a row
        const size = level === 2 ? 0.65 + 0.35 * swing : 1;
        shrub(out, x, y, z, size, 1 + 1.3 * swing, tint(LEAF, 0.85 + 0.35 * swing));
      }
      walked -= face.length;
    }
  }
}

/** Screened plant along the roof of the long north wing. */
function plant(out, level) {
  const ring = outwardRing([
    [12.6, -78],
    [21, -77.4],
    [16.6, -5],
    [8.6, -5.6],
  ]);
  const y = PARTS.get(592)[1];
  ring.forEach((a, i) => {
    const F = wallFace(a, ring[(i + 1) % ring.length]);
    const face = (u0, u1, y0, y1, d, color) =>
      quad4(out, 'frame', F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
    face(0, F.length, y, PLANT, 0, BAND);
    if (level < 2) return;
    const n = Math.round(F.length / 2.4);
    for (let k = 0; k < n; k++) {
      const u = (F.length * (k + 0.5)) / n;
      face(u - 0.15, u + 0.15, y, PLANT - 0.2, 0.05, GRAPHITE);
    }
  });
  cap(out, 'planted', ring, PLANT, true, STONE);
}

function build(out, level) {
  const plan = rings([1.6, 0.7, 0.16][level]);
  for (const [part, edges] of plan) {
    const [low, high] = PARTS.get(part);
    const ring = edges.map(({ a }) => a);
    for (const edge of edges) {
      for (const [y0, y1] of open([low, high], edge.other)) {
        if (y0 < STREET) wall(out, edge, y0, Math.min(y1, STREET), level);
        if (y1 > STREET) wall(out, edge, Math.max(y0, STREET), y1, level);
      }
      // The foundation closes the plan below the pavement on every side that meets the street.
      const street = !edge.other || PARTS.get(edge.other)[0] > 0;
      if (low === 0 && street)
        quad4(out, 'base', at(edge.a, edge.mitre, 0, FOOT), at(edge.b, edge.mitreB, 0, FOOT), at(edge.b, edge.mitreB, 0, 0), at(edge.a, edge.mitre, 0, 0), STONE);
    }
    if (low === STREET) cap(out, 'base', ring, STREET, false, tint(COLUMN, 0.8));
    if (low === 0 && level === 2) cap(out, 'base', ring, FOOT, false, STONE);
    const hole = part === 589 ? plan.get(590).map(({ a }) => a) : [];
    cap(out, part === 593 ? 'glazing' : 'planted', ring, high, true, part === 593 ? RAIL : high > 50 ? STONE : PAVING, hole);
    if (level) blades(out, edges, part, level);
    if (level && low === STREET) columns(out, edges, level);
  }
  if (level) terraces(out, plan, level);
  plant(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
