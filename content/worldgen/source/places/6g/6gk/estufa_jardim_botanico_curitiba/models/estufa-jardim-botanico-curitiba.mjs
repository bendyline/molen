/**
 * Greenhouse of the Curitiba botanical garden: a long glass hall with rounded ends and a curved
 * shoulder, and three equal eight-sided glass towers with domes on its middle line.
 *
 * The plan follows the mapped outline; the front's parts were measured in an open photograph and
 * scaled to the published 18 m. Local +Z is the west front towards the French garden, +X runs
 * south along the hall, y 0 is the floor.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  fan,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.72, doubleSided: true },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    roughness: 0.2,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.36],
    doubleSided: true,
  },
  leaf: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.9, doubleSided: true },
};
const white = rgb('e6e8e4'),
  bar = rgb('dcdfdb'),
  stone = rgb('b3ada1'),
  soil = rgb('6f6350'),
  path = rgb('a89f8f'),
  trunk = rgb('7a6a55'),
  plants = ['4f7348', '5f8452', '456a42', '6f9159'].map(rgb),
  panes = ['b9d0d2', 'c6d9d9', 'aec8cb'].map(rgb);

/** Floor to wall rail, shoulder, tower rail and crown. */
const RAIL = 5.3,
  SHOULDER = 9.3,
  TOWER = 13.9,
  CROWN = 18,
  FOOT = -2.8,
  SILL = 0.35,
  RADIUS = 4.17,
  CENTRES = [-8.35, 0, 8.35];
/** Corners of the hall and of the foot line of the towers that its shoulder climbs to. */
const OUTER = [
    [8.1, 9.3],
    [14.1, 6.3],
    [17.05, 0],
    [14.1, -6.3],
    [8.1, -9.3],
    [-8.1, -9.3],
    [-14.1, -6.3],
    [-17.05, 0],
    [-14.1, 6.3],
    [-8.1, 9.3],
  ],
  D = RADIUS * Math.SQRT1_2,
  INNER = [
    [8.35, RADIUS],
    [8.35 + D, D],
    [8.35 + RADIUS, 0],
    [8.35 + D, -D],
    [8.35, -RADIUS],
    [-8.35, -RADIUS],
    [-8.35 - D, -D],
    [-8.35 - RADIUS, 0],
    [-8.35 - D, D],
    [-8.35, RADIUS],
  ];
/** Posts of the long sides, as shares of their length. */
const LONG = [0, 0.25, 0.383, 0.617, 0.75, 1];

const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** Unit vector out of the plan from the edge a-b. */
function outOf(a, b, centre = [0, 0]) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
  const m = mix(a, b, 0.5);
  return (m[0] - centre[0]) * n[0] + (m[1] - centre[1]) * n[1] < 0 ? [-n[0], -n[1]] : n;
}

/** One bay of a curved glass skin that rises from the edge a-b and bends in to c-d. */
function shell(out, rank, [a, b], [c, d], centre, y0, rise, rows, bars) {
  const e = outOf(a, b, centre),
    length = Math.hypot(b[0] - a[0], b[1] - a[1]),
    closes = c === d;
  const at = (s, row, o = 0) => {
    const t = ((row / rows) * Math.PI) / 2,
      p = mix(mix(a, b, s), mix(c, d, s), 1 - Math.cos(t));
    return [p[0] + e[0] * Math.cos(t) * o, y0 + rise * Math.sin(t) + Math.sin(t) * o, p[1] + e[1] * Math.cos(t) * o];
  };
  for (let j = 0; j < rows; j++) {
    const colour = panes[(j + Math.round(Math.abs(a[0]))) % 3];
    if (closes && j === rows - 1) tri(out, 'glass', at(0, j), at(1, j), at(0, rows), colour);
    else quad4(out, 'glass', at(0, j), at(1, j), at(1, j + 1), at(0, j + 1), colour);
  }
  if (rank === 0) return at;
  for (let j = 1; j < rows; j += rank === 2 ? 1 : 2)
    quad4(out, 'iron', at(0, j - 0.05, 0.03), at(1, j - 0.05, 0.03), at(1, j + 0.05, 0.03), at(0, j + 0.05, 0.03), bar);
  const n = rank === 2 ? bars : Math.ceil(bars / 3),
    w = (rank === 2 ? 0.035 : 0.06) / length;
  for (let i = 1; i < n; i++)
    for (let j = 0; j < rows - (closes ? 1 : 0); j++)
      quad4(out, 'iron', at(i / n - w, j, 0.06), at(i / n + w, j, 0.06), at(i / n + w, j + 1, 0.06), at(i / n - w, j + 1, 0.06), bar);
  return at;
}
/** Tube along one edge of a curved skin; a flat strip at the far level. */
function rib(out, rank, at, rows, width) {
  for (let j = 0; j < rows; j++) {
    if (rank === 2) beam(out, 'iron', at(0, j, 0.02), at(0, j + 1, 0.02), width, width, white);
    else {
      const [p, q] = [at(0, j, 0.08), at(0, j + 1, 0.08)],
        [r, s] = [at(0.12, j, 0.08), at(0.12, j + 1, 0.08)],
        l = Math.hypot(r[0] - p[0], r[2] - p[2]) || 1,
        u = [((r[0] - p[0]) / l) * width * 0.6, ((r[2] - p[2]) / l) * width * 0.6];
      if (Math.hypot(s[0] - q[0], s[2] - q[2]) < 1e-6 && j === rows - 1)
        tri(out, 'iron', [p[0] - u[0], p[1], p[2] - u[1]], [p[0] + u[0], p[1], p[2] + u[1]], q, white);
      else quad4(out, 'iron', [p[0] - u[0], p[1], p[2] - u[1]], [p[0] + u[0], p[1], p[2] + u[1]], [q[0] + u[0], q[1], q[2] + u[1]], [q[0] - u[0], q[1], q[2] - u[1]], white);
    }
  }
}

/** Upright glass bay with an arch, smaller arches inside it and a grid of bars below. */
function bay(out, rank, a, b, centre, y0, y1, spring, { door = false } = {}) {
  const e = outOf(a, b, centre),
    length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const at = (u, y, o = 0) => {
    const p = mix(a, b, u / length);
    return [p[0] + e[0] * o, y, p[1] + e[1] * o];
  };
  quad4(out, 'glass', at(0, y0), at(length, y0), at(length, y1), at(0, y1), panes[Math.round(length * 3 + y0) % 3]);
  if (rank === 0) return;
  const strip = (u0, v0, u1, v1, w, o, colour) => {
    const l = Math.hypot(u1 - u0, v1 - v0),
      nx = (-(v1 - v0) / l) * (w / 2),
      ny = ((u1 - u0) / l) * (w / 2);
    quad4(out, 'iron', at(u0 - nx, v0 - ny, o), at(u1 - nx, v1 - ny, o), at(u1 + nx, v1 + ny, o), at(u0 + nx, v0 + ny, o), colour);
  };
  const half = length / 2 - 0.16,
    height = y1 - 0.18 - spring,
    segments = rank === 2 ? 12 : 6;
  for (const [i, k] of (rank === 2 ? [1, 0.74, 0.48, 0.22] : [1]).entries())
    for (let j = 0; j < segments; j++) {
      const [p, q] = [j, j + 1].map((t) => (t / segments) * Math.PI);
      strip(
        length / 2 + half * k * Math.cos(p),
        spring + height * k * Math.sin(p),
        length / 2 + half * k * Math.cos(q),
        spring + height * k * Math.sin(q),
        i === 0 ? 0.17 : 0.06,
        i === 0 ? 0.1 : 0.05,
        i === 0 ? white : bar,
      );
    }
  strip(0.1, spring, length - 0.1, spring, 0.07, 0.03, bar);
  if (rank < 2) return;
  const n = Math.max(3, Math.round(length / 0.62)),
    head = y0 + 2.25;
  for (let i = 1; i < n; i++) {
    const u = (i / n) * length;
    strip(u, door && Math.abs(u - length / 2) < 1.35 ? head : y0, u, spring, 0.055, 0.06, bar);
  }
  for (let y = y0 + 0.75; y < spring - 0.3; y += 0.75) {
    if (door && y < head + 0.1) {
      strip(0.1, y, length / 2 - 1.35, y, 0.055, 0.03, bar);
      strip(length / 2 + 1.35, y, length - 0.1, y, 0.055, 0.03, bar);
    } else strip(0.1, y, length - 0.1, y, 0.055, 0.03, bar);
  }
  if (!door) return;
  for (const u of [-1.35, 0, 1.35]) strip(length / 2 + u, y0 - 0.3, length / 2 + u, head, 0.12, 0.12, white);
  strip(length / 2 - 1.4, head, length / 2 + 1.4, head, 0.14, 0.14, white);
}

function hall(out, rank) {
  const rows = rank === 2 ? 6 : 4;
  extrude(out, 'base', OUTER, FOOT, SILL, stone, { topSlot: 'base', topColor: path });
  for (let k = 0; k < OUTER.length; k++) {
    const n = (k + 1) % OUTER.length,
      long = k === 4 || k === 9,
      marks = long && rank > 0 ? LONG : [0, 1];
    for (let i = 0; i + 1 < marks.length; i++) {
      const [s, t] = [marks[i], marks[i + 1]],
        a = mix(OUTER[k], OUTER[n], s),
        b = mix(OUTER[k], OUTER[n], t);
      bay(out, rank, a, b, [0, 0], SILL, RAIL, 2.35, { door: k === 9 && i === 2 });
      const at = shell(out, rank, [a, b], [mix(INNER[k], INNER[n], s), mix(INNER[k], INNER[n], t)], [0, 0], RAIL, SHOULDER - RAIL, rows, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.66));
      rib(out, rank, at, rows, 0.24);
      if (rank === 0) {
        const e = outOf(a, b),
          q = (p, y) => [p[0] + e[0] * 0.08, y, p[1] + e[1] * 0.08],
          c = mix(a, b, 0.35 / Math.hypot(b[0] - a[0], b[1] - a[1]));
        quad4(out, 'iron', q(a, RAIL - 0.15), q(b, RAIL - 0.15), q(b, RAIL + 0.15), q(a, RAIL + 0.15), white);
        quad4(out, 'iron', q(a, SILL), q(c, SILL), q(c, RAIL), q(a, RAIL), white);
      } else {
        beam(out, 'iron', [a[0], SILL, a[1]], [a[0], RAIL, a[1]], 0.3, 0.3, white);
        beam(out, 'iron', [a[0], RAIL, a[1]], [b[0], RAIL, b[1]], 0.24, 0.24, white);
      }
    }
    if (rank > 0) beam(out, 'iron', [INNER[k][0], SHOULDER, INNER[k][1]], [INNER[n][0], SHOULDER, INNER[n][1]], 0.2, 0.24, white);
  }
  // Flat glass between the feet of the towers.
  for (const s of [-1, 1])
    for (const x of [-4.175, 4.175]) {
      const p = (u, z) => [x + u, SHOULDER, s * z];
      quad4(out, 'glass', p(-4.175, RADIUS), p(4.175, RADIUS), p(4.175 - D, D), p(-4.175 + D, D), panes[1]);
      tri(out, 'glass', p(-4.175 + D, D), p(4.175 - D, D), p(0, 0), panes[1]);
    }
}

function towers(out, rank) {
  const rows = rank === 2 ? 8 : rank === 1 ? 6 : 4;
  for (const cx of CENTRES) {
    const corner = (i) => [cx + RADIUS * Math.sin((i * Math.PI) / 4), RADIUS * Math.cos((i * Math.PI) / 4)],
      middle = [cx, 0];
    for (let i = 0; i < 8; i++) {
      const a = corner(i),
        b = corner(i + 1);
      bay(out, rank, a, b, middle, SHOULDER, TOWER, 11.9);
      const at = shell(out, rank, [a, b], [middle, middle], middle, TOWER, CROWN - TOWER - 0.12, rows, 5);
      rib(out, rank, at, rows, 0.17);
      if (rank === 0) {
        beamStrip(out, a, middle);
        continue;
      }
      beam(out, 'iron', [a[0], SHOULDER, a[1]], [a[0], TOWER, a[1]], 0.24, 0.24, white);
      beam(out, 'iron', [a[0], TOWER, a[1]], [b[0], TOWER, b[1]], 0.2, 0.22, white);
      // Columns inside the hall carry the towers; neighbours share the corner between them.
      if (cx > CENTRES[0] && i === 6) continue;
      beam(out, 'iron', [a[0], SILL, a[1]], [a[0], SHOULDER, a[1]], 0.28, 0.28, white);
    }
    if (rank > 0) abox(out, 'iron', [cx - 0.22, CROWN - 0.12, -0.22], [cx + 0.22, CROWN, 0.22], white);
    else fan(out, 'iron', [[cx - 0.2, CROWN, -0.2], [cx - 0.2, CROWN, 0.2], [cx + 0.2, CROWN, 0.2], [cx + 0.2, CROWN, -0.2]], white);
  }
}
/** Far-level post of a tower. */
function beamStrip(out, a, middle) {
  const l = Math.hypot(a[0] - middle[0], a[1]),
    t = [((-a[1]) / l) * 0.14, ((a[0] - middle[0]) / l) * 0.14],
    p = [middle[0] + (a[0] - middle[0]) * 1.02, a[1] * 1.02];
  quad4(out, 'iron', [p[0] - t[0], SHOULDER, p[1] - t[1]], [p[0] + t[0], SHOULDER, p[1] + t[1]], [p[0] + t[0], TOWER, p[1] + t[1]], [p[0] - t[0], TOWER, p[1] - t[1]], white);
}

/** Beds of low plants beside the paths and tall palms under the domes. */
function garden(out, rank) {
  const beds = [
    [12.2, 3.6, 2.5, 1.9],
    [12.2, -3.6, 2.5, 1.9],
    [5.2, 6.4, 2.3, 1.7],
    [5.4, -6.2, 2.6, 1.8],
    [0, -6.6, 2.3, 1.7],
    [-5.2, 6.4, 2.3, 1.7],
    [-5.4, -6.2, 2.6, 1.8],
    [-12.2, 3.6, 2.5, 1.9],
    [-12.2, -3.6, 2.5, 1.9],
    [4.2, 0, 1.8, 1.5],
    [-4.2, 0, 1.8, 1.5],
  ];
  beds.forEach(([x, z, rx, rz], i) => {
    mound(out, rank, [x, SILL, z], rx, rz, 1.5 + (i % 3) * 0.5, i);
    if (rank === 2) mound(out, rank, [x + rx * 0.5, SILL, z - rz * 0.35], rx * 0.5, rz * 0.55, 2.7 + (i % 2) * 0.6, i + 1);
  });
  for (const [x, z, h] of [
    [-8.6, 0.4, 11.4],
    [-7.2, -1.7, 8.2],
    [0.3, -1.2, 12.2],
    [-1.4, 1.1, 8.8],
    [8.5, 0.5, 11.2],
    [9.8, -1.5, 8],
  ])
    palm(out, rank, x, z, h);
}
function mound(out, rank, [x, y, z], rx, rz, height, seed) {
  const n = rank === 2 ? 9 : 5,
    ring = (k, h) =>
      Array.from({ length: n }, (_, i) => {
        const a = ((i + (k % 2) * 0.5) / n) * 2 * Math.PI,
          j = 1 + (((i * 7 + seed * 5 + k * 3) % 5) - 2) * 0.09;
        return [x + Math.cos(a) * rx * (1 - k * 0.42) * j, y + h * j, z + Math.sin(a) * rz * (1 - k * 0.42) * j];
      });
  const low = ring(0, 0.02),
    mid = ring(1, height * 0.72);
  for (let i = 0; i < n; i++) {
    const m = (i + 1) % n;
    tri(out, 'leaf', low[i], low[m], mid[i], plants[(i + seed) % 4]);
    tri(out, 'leaf', low[m], mid[m], mid[i], plants[(i + seed + 1) % 4]);
    tri(out, 'leaf', mid[i], mid[m], [x, y + height, z], plants[(i + seed + 2) % 4]);
  }
  if (rank === 2) fan(out, 'base', ring(0, 0.04).map(([u, , w]) => [x + (u - x) * 1.12, y + 0.05, z + (w - z) * 1.12]).reverse(), soil);
}
function palm(out, rank, x, z, h) {
  if (rank > 0) abox(out, 'leaf', [x - 0.13, SILL, z - 0.13], [x + 0.13, h, z + 0.13], trunk);
  const n = rank === 2 ? 11 : 6;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI + h,
      reach = Math.min(2.3, RADIUS - 0.6 - Math.hypot(x - CENTRES.reduce((p, q) => (Math.abs(q - x) < Math.abs(p - x) ? q : p)), z)),
      p = (r, y, o) => [x + Math.cos(a + o) * r, h + y, z + Math.sin(a + o) * r];
    // A frond of two halves that fold along its rib.
    for (const o of [0.24, -0.24]) tri(out, 'leaf', [x, h, z], p(reach * 0.55, 0.3, o), p(reach, -0.55, 0), plants[(i + (o > 0 ? 0 : 1)) % 4]);
  }
}

function greenhouse(out, rank) {
  hall(out, rank);
  towers(out, rank);
  garden(out, rank);
}
/** Glass, bars and leaves are drawn from both sides, so only the plinth needs turning. */
const open = ['glass', 'iron', 'leaf'];
export const buildMaster = layered(outward((out) => greenhouse(out, 2), { maxTriangles: 16000, open }));
export const buildDistrict = layered(outward((out) => greenhouse(out, 1), { maxTriangles: 4000, open }));
export const buildSkyline = layered(outward((out) => greenhouse(out, 0), { maxTriangles: 1000, open }));
